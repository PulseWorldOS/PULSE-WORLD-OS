/**
 * Neurolov + Supabase + WebGPU
 */

// TEST ONLY
const JWT =
  "eyJhbGciOiJFUzI1NiIsImtpZCI6Ijc5NTM0YTUyLTdmM2EtNDQ0Ni1hMWZmLWZjMzllZWIzNzgxNyIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJodHRwczovL2prdXBzb3Jkbm1mdHNoeGR6bWRlLnN1cGFiYXNlLmNvL2F1dGgvdjEiLCJzdWIiOiI2MjIxMGI0My1iNTg2LTQ5Y2QtYWJhMy05MGMxNTMzYzRiZjYiLCJhdWQiOiJhdXRoZW50aWNhdGVkIiwiZXhwIjoxNzk2Njc0NDcwLCJpYXQiOjE3OTY2NzA4NzAsImVtYWlsIjoiYWxkd3luZm94MTAxQGdtYWlsLmNvbSIsInBob25lIjoiIiwiYXBwX21ldGFkYXRhIjp7InByb3ZpZGVyIjoiZW1haWwiLCJwcm92aWRlcnMiOlsiZW1haWwiXX0sInVzZXJfbWV0YWRhdGEiOnsiZW1haWwiOiJhbGR3eW5mb3gxMDFAZ21haWwuY29tIiwiZW1haWxfdmVyaWZpZWQiOnRydWUsInBob25lX3ZlcmlmaWVkIjpmYWxzZSwic3ViIjoiNjIyMTBiNDMtYjU4Ni00OWNkLWFiYTMtOTBjMTUzM2M0YmY2In0sInJvbGUiOiJhdXRoZW50aWNhdGVkIiwiYWFsIjoiYWFsMSIsImFtciI6W3sibWV0aG9kIjoicGFzc3dvcmQiLCJ0aW1lc3RhbXAiOjE3OTY2NzA4NzB9XSwic2Vzc2lvbl9pZCI6ImU0MTRiZGRjLWQ4YmMtNDlmYS04ZjQ2LTg2ZjI2ZGY5ZDA4YyIsImlzX2Fub255bW91cyI6ZmFsc2V9.VZ1lazS0NvSZFKazHCBIn_zDLZxolKo7FXXNkKivpiezCM2BiW7CKzPWu2asknd3ke-yJswxT2zJOyWhhmnD6A";


const SUPABASE_URL =
  "https://jkupsordnmftshxdzmde.supabase.co";

const NODE_ID =
  "a9e949a5-4381-4bcc-b68c-81013dc70f1e";

const USER_ID =
  "62210b43-b586-49cd-aba3-90c1533c4bf6";

/**
 * Node Identity
 */
async function fetchNode() {
  const response = await fetch(
    `${SUPABASE_URL}/rest/v1/nodes?id=eq.${NODE_ID}`,
    {
      headers: {
        Authorization: `Bearer ${JWT}`,
        Accept: "application/json"
      }
    }
  );

  const text = await response.text();

  console.log("NODE STATUS:", response.status);
  console.log("NODE RESPONSE:", text);

  if (!response.ok) {
    throw new Error(text);
  }

  return JSON.parse(text);
}

/**
 * Points Ledger
 */
async function fetchPointsLedger() {
  const response = await fetch(
    `${SUPABASE_URL}/rest/v1/points_ledger?user_id=eq.${USER_ID}&node_id=eq.${NODE_ID}`,
    {
      headers: {
        Authorization: `Bearer ${JWT}`,
        Accept: "application/json"
      }
    }
  );

  const text = await response.text();

  console.log("LEDGER STATUS:", response.status);
  console.log("LEDGER RESPONSE:", text);

  if (!response.ok) {
    throw new Error(text);
  }

  return JSON.parse(text);
}

function prepareGPUData(
  nodeData,
  ledgerData
) {
  const node =
    Array.isArray(nodeData)
      ? nodeData[0]
      : nodeData;

  const totalPoints =
    ledgerData.reduce(
      (sum, row) =>
        sum + Number(row.pts || 0),
      0
    );

  return new Float32Array([
    Number(node?.compute_power || 0),
    totalPoints,
    ledgerData.length,
    Number(node?.rank || 0)
  ]);
}

async function initializeWebGPU() {
  const adapter =
    await navigator.gpu.requestAdapter();

  if (!adapter) {
    throw new Error(
      "No GPU adapter available"
    );
  }

  return adapter.requestDevice();
}

async function createGPUBuffer(
  device,
  data
) {
  const buffer =
    device.createBuffer({
      size: data.byteLength,
      usage:
        GPUBufferUsage.STORAGE |
        GPUBufferUsage.COPY_DST |
        GPUBufferUsage.COPY_SRC,
      mappedAtCreation: true
    });

  new Float32Array(
    buffer.getMappedRange()
  ).set(data);

  buffer.unmap();

  return buffer;
}

function createComputePipeline(device) {
  const shader =
    device.createShaderModule({
      code: `
        @group(0) @binding(0)
        var<storage, read_write> data: array<f32>;

        @compute @workgroup_size(64)
        fn processData(
          @builtin(global_invocation_id)
          gid: vec3<u32>
        ) {
          let i = gid.x;

          if (i < arrayLength(&data)) {
            data[i] = data[i] * 2.0;
          }
        }
      `
    });

  return device.createComputePipeline({
    layout: "auto",
    compute: {
      module: shader,
      entryPoint: "processData"
    }
  });
}

async function executeCompute(
  device,
  pipeline,
  gpuBuffer
) {
  const bindGroup =
    device.createBindGroup({
      layout:
        pipeline.getBindGroupLayout(0),
      entries: [
        {
          binding: 0,
          resource: {
            buffer: gpuBuffer
          }
        }
      ]
    });

  const encoder =
    device.createCommandEncoder();

  const pass =
    encoder.beginComputePass();

  pass.setPipeline(pipeline);
  pass.setBindGroup(0, bindGroup);

  pass.dispatchWorkgroups(1);

  pass.end();

  device.queue.submit([
    encoder.finish()
  ]);

  await device.queue.onSubmittedWorkDone();
}

async function main() {
  try {
    const [nodeData, ledgerData] =
      await Promise.all([
        fetchNode(),
        fetchPointsLedger()
      ]);

    console.log(
      "NODE:",
      nodeData
    );

    console.log(
      "LEDGER:",
      ledgerData
    );

    const gpuData =
      prepareGPUData(
        nodeData,
        ledgerData
      );

    console.log(
      "GPU DATA:",
      gpuData
    );

    const device =
      await initializeWebGPU();

    const gpuBuffer =
      await createGPUBuffer(
        device,
        gpuData
      );

    const pipeline =
      createComputePipeline(device);

    await executeCompute(
      device,
      pipeline,
      gpuBuffer
    );

    console.log(
      "Neurolov processing complete"
    );
  } catch (err) {
    console.error(
      "ERROR:",
      err
    );
  }
}

main();