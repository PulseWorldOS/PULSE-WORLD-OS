/**
 * Neurolov + Supabase + WebGPU
 *
 * NOTE:
 * Replace SUPABASE_ANON_KEY with the key found
 * in the Network tab if the request requires it.
 */

// TEST ONLY
const JWT =
  "eyJhbGciOiJFUzI1NiIsImtpZCI6Ijc5NTM0YTUyLTdmM2EtNDQ0Ni1hMWZmLWZjMzllZWIzNzgxNyIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJodHRwczovL2prdXBzb3Jkbm1mdHNoeGR6bWRlLnN1cGFiYXNlLmNvL2F1dGgvdjEiLCJzdWIiOiI2MjIxMGI0My1iNTg2LTQ5Y2QtYWJhMy05MGMxNTMzYzRiZjYiLCJhdWQiOiJhdXRoZW50aWNhdGVkIiwiZXhwIjoxNzk2Njc0NDcwLCJpYXQiOjE3OTY2NzA4NzAsImVtYWlsIjoiYWxkd3luZm94MTAxQGdtYWlsLmNvbSIsInBob25lIjoiIiwiYXBwX21ldGFkYXRhIjp7InByb3ZpZGVyIjoiZW1haWwiLCJwcm92aWRlcnMiOlsiZW1haWwiXX0sInVzZXJfbWV0YWRhdGEiOnsiZW1haWwiOiJhbGR3eW5mb3gxMDFAZ21haWwuY29tIiwiZW1haWxfdmVyaWZpZWQiOnRydWUsInBob25lX3ZlcmlmaWVkIjpmYWxzZSwic3ViIjoiNjIyMTBiNDMtYjU4Ni00OWNkLWFiYTMtOTBjMTUzM2M0YmY2In0sInJvbGUiOiJhdXRoZW50aWNhdGVkIiwiYWFsIjoiYWFsMSIsImFtciI6W3sibWV0aG9kIjoicGFzc3dvcmQiLCJ0aW1lc3RhbXAiOjE3OTY2NzA4NzB9XSwic2Vzc2lvbl9pZCI6ImU0MTRiZGRjLWQ4YmMtNDlmYS04ZjQ2LTg2ZjI2ZGY5ZDA4YyIsImlzX2Fub255bW91cyI6ZmFsc2V9.VZ1lazS0NvSZFKazHCBIn_zDLZxolKo7FXXNkKivpiezCM2BiW7CKzPWu2asknd3ke-yJswxT2zJOyWhhmnD6A";


const SUPABASE_URL =
  "https://jkupsordnmftshxdzmde.supabase.co";

const NODE_ID =
  "b74ce3e0-d3a2-4668-8734-bddef8bb618b";

/**
 * Optional:
 * Look in DevTools -> Network -> Request Headers
 * for the actual anon/public key.
 */
const SUPABASE_ANON_KEY = "";

async function fetchNode() {
  try {
    const response = await fetch(
      `${SUPABASE_URL}/rest/v1/nodes?id=eq.${NODE_ID}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${JWT}`,
          apikey: SUPABASE_ANON_KEY,
          Accept: "application/json"
        }
      }
    );

    console.log(
      "Status:",
      response.status
    );

    const text =
      await response.text();

    console.log(
      "Raw Response:",
      text
    );

    if (!response.ok) {
      throw new Error(
        `HTTP ${response.status}`
      );
    }

    const data = JSON.parse(text);

    console.log(
      "Node Data:",
      data
    );

    return data;
  } catch (err) {
    console.error(
      "Fetch failed:",
      err
    );

    return null;
  }
}

function prepareGPUData(data) {
  const node =
    Array.isArray(data)
      ? data[0]
      : data;

  if (!node) {
    return new Float32Array([0]);
  }

  console.log(
    "Node Fields:",
    Object.keys(node)
  );

  return new Float32Array([
    Number(node.compute_power || 0),
    Number(node.points || 0),
    Number(node.rank || 0),
    Number(node.reward || 0)
  ]);
}

async function initializeWebGPU() {
  if (!navigator.gpu) {
    throw new Error(
      "WebGPU unavailable"
    );
  }

  const adapter =
    await navigator.gpu.requestAdapter();

  const device =
    await adapter.requestDevice();

  return device;
}

async function createGPUBuffer(
  device,
  data
) {
  const gpuBuffer =
    device.createBuffer({
      size: data.byteLength,
      usage:
        GPUBufferUsage.STORAGE |
        GPUBufferUsage.COPY_DST |
        GPUBufferUsage.COPY_SRC,
      mappedAtCreation: true
    });

  new Float32Array(
    gpuBuffer.getMappedRange()
  ).set(data);

  gpuBuffer.unmap();

  return gpuBuffer;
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
  const nodeData =
    await fetchNode();

  if (!nodeData) {
    return;
  }

  const gpuData =
    prepareGPUData(nodeData);

  console.log(
    "GPU Input:",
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
    "Completed"
  );
}

main();