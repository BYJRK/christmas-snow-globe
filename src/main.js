import { showStatus } from "./core/status.js";

// Building the scene blocks the page for a moment, so let the loading text appear first.
requestAnimationFrame(() =>
  setTimeout(async () => {
    try {
      const { start } = await import("./app.js");
      await start();
    } catch (error) {
      showStatus(
        error.message === "WebGL2"
          ? "请启用 WebGL 2 硬件加速以显示场景"
          : "场景加载失败，请刷新重试",
      );
      throw error;
    }
  })
);
