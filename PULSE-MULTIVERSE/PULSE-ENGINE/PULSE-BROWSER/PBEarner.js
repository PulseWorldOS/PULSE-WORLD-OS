/**
 * Neurolov API + WebGPU Example
 */

const NEUROLOV_API_URL =
  "https://neurolov.com/profile-dashboard";

/**
 * Fetch user dashboard
 */
async function fetchProfileDashboard(jwt) {
  try {
    const response = await fetch(
      NEUROLOV_API_URL,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${jwt}`,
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

/**
 * Convert user data into GPU-friendly format
 */
function prepareUserData(data) {
  const user = data?.user || {};

  return new Float32Array([
    Number(user.computePower || 0),
    Number(user.xp || 0),
    Number(user.level || 0),
    Number(user.referrals || 0)
  ]);
}

/**
 * Upload data to GPU
 */
async function runWebGPUCompute(inputData) {
  if (!navigator.gpu) {
    throw new Error(
      "WebGPU is not supported."
    );
  }

  const adapter =
    await navigator.gpu.requestAdapter();

  if (!adapter) {
    throw new Error(
      "GPU adapter unavailable."
    );
  }

  const device =
    await adapter.requestDevice();

  const gpuBuffer =
    device.createBuffer({
      size: inputData.byteLength,
      usage:
        GPUBufferUsage.STORAGE |
        GPUBufferUsage.COPY_DST |
        GPUBufferUsage.COPY_SRC,
      mappedAtCreation: true
    });

  new Float32Array(
    gpuBuffer.getMappedRange()
  ).set(inputData);

  gpuBuffer.unmap();

  console.log(
    "Data uploaded to GPU:",
    inputData
  );

  return {
    device,
    gpuBuffer
  };
}

/**
 * Example compute shader
 */
function createComputePipeline(device) {
  const shaderModule =
    device.createShaderModule({
      code: `
        @group(0) @binding(0)
        var<storage, read_write> data : array<f32>;

        @compute @workgroup_size(64)
        fn processData(
          @builtin(global_invocation_id)
          id : vec3<u32>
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

/**
 * Run compute workload
 */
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

  const commandEncoder =
    device.createCommandEncoder();

  const pass =
    commandEncoder.beginComputePass();

  pass.setPipeline(pipeline);
  pass.setBindGroup(0, bindGroup);

  pass.dispatchWorkgroups(1);

  pass.end();

  device.queue.submit([
    commandEncoder.finish()
  ]);
}

/**
 * Main
 */
(async () => {
  try {
    const jwt =
      localStorage.getItem(
        "neurolov_token"
      );

    if (!jwt) {
      throw new Error(
        "Missing Neurolov JWT token."
      );
    }

    const dashboard =
      await fetchProfileDashboard(jwt);

    if (!dashboard) return;

    const gpuData =
      prepareUserData(dashboard);

    const {
      device,
      gpuBuffer
    } = await runWebGPUCompute(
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
      "WebGPU compute completed."
    );
  } catch (err) {
    console.error(err);
  }
})();