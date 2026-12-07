/**
 * Neurolov API + WebGPU Example
 */

// TEST ONLY
const JWT =
  "eyJhbGciOiJFUzI1NiIsImtpZCI6Ijc5NTM0YTUyLTdmM2EtNDQ0Ni1hMWZmLWZjMzllZWIzNzgxNyIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJodHRwczovL2prdXBzb3Jkbm1mdHNoeGR6bWRlLnN1cGFiYXNlLmNvL2F1dGgvdjEiLCJzdWIiOiI2MjIxMGI0My1iNTg2LTQ5Y2QtYWJhMy05MGMxNTMzYzRiZjYiLCJhdWQiOiJhdXRoZW50aWNhdGVkIiwiZXhwIjoxNzk2Njc0NDcwLCJpYXQiOjE3OTY2NzA4NzAsImVtYWlsIjoiYWxkd3luZm94MTAxQGdtYWlsLmNvbSIsInBob25lIjoiIiwiYXBwX21ldGFkYXRhIjp7InByb3ZpZGVyIjoiZW1haWwiLCJwcm92aWRlcnMiOlsiZW1haWwiXX0sInVzZXJfbWV0YWRhdGEiOnsiZW1haWwiOiJhbGR3eW5mb3gxMDFAZ21haWwuY29tIiwiZW1haWxfdmVyaWZpZWQiOnRydWUsInBob25lX3ZlcmlmaWVkIjpmYWxzZSwic3ViIjoiNjIyMTBiNDMtYjU4Ni00OWNkLWFiYTMtOTBjMTUzM2M0YmY2In0sInJvbGUiOiJhdXRoZW50aWNhdGVkIiwiYWFsIjoiYWFsMSIsImFtciI6W3sibWV0aG9kIjoicGFzc3dvcmQiLCJ0aW1lc3RhbXAiOjE3OTY2NzA4NzB9XSwic2Vzc2lvbl9pZCI6ImU0MTRiZGRjLWQ4YmMtNDlmYS04ZjQ2LTg2ZjI2ZGY5ZDA4YyIsImlzX2Fub255bW91cyI6ZmFsc2V9.VZ1lazS0NvSZFKazHCBIn_zDLZxolKo7FXXNkKivpiezCM2BiW7CKzPWu2asknd3ke-yJswxT2zJOyWhhmnD6A";

const NEUROLOV_API_URL =
  "https://neurolov.com/profile-dashboard";

async function fetchProfileDashboard() {
  try {
    const response = await fetch(
      NEUROLOV_API_URL,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${JWT}`,
          "Content-Type": "application/json"
        }
      }
    );

    if (!response.ok) {
      throw new Error(
        `HTTP ${response.status}: ${response.statusText}`
      );
    }

    const data = await response.json();

    console.log(
      "Neurolov dashboard loaded:",
      data
    );

    return data;
  } catch (error) {
    console.error(
      "Failed to load dashboard:",
      error
    );

    return null;
  }
}

function prepareUserData(data) {
  const user = data?.user || {};

  return new Float32Array([
    Number(user.computePower || 0),
    Number(user.xp || 0),
    Number(user.level || 0),
    Number(user.referrals || 0)
  ]);
}

async function createGPUBuffer(device, data) {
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

async function initializeWebGPU() {
  if (!navigator.gpu) {
    throw new Error(
      "WebGPU not supported."
    );
  }

  const adapter =
    await navigator.gpu.requestAdapter();

  if (!adapter) {
    throw new Error(
      "No GPU adapter available."
    );
  }

  const device =
    await adapter.requestDevice();

  return device;
}

function createComputePipeline(device) {
  const shaderModule =
    device.createShaderModule({
      code: `
        @group(0) @binding(0)
        var<storage, read_write> data: array<f32>;

        @compute @workgroup_size(64)
        fn processData(
          @builtin(global_invocation_id)
          id: vec3<u32>
        ) {
          let index = id.x;

          if (index < arrayLength(&data)) {
            data[index] = data[index] * 2.0;
          }
        }
      `
    });

  return device.createComputePipeline({
    layout: "auto",
    compute: {
      module: shaderModule,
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

  console.log(
    "GPU compute completed."
  );
}

async function main() {
  try {
    const dashboard =
      await fetchProfileDashboard();

    if (!dashboard) {
      return;
    }

    const gpuData =
      prepareUserData(dashboard);

    console.log(
      "Prepared GPU Data:",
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
      "Neurolov processing complete."
    );
  } catch (error) {
    console.error(
      "Application error:",
      error
    );
  }
}

main();