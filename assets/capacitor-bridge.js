(function () {
  function uint8ToBase64(bytes) {
    var chunkSize = 0x8000;
    var binary = "";
    for (var i = 0; i < bytes.length; i += chunkSize) {
      var chunk = bytes.subarray(i, i + chunkSize);
      binary += String.fromCharCode.apply(null, chunk);
    }
    return btoa(binary);
  }

  function isCapacitorNative() {
    return Boolean(
      window.Capacitor &&
      typeof window.Capacitor.isNativePlatform === "function" &&
      window.Capacitor.isNativePlatform()
    );
  }

  if (!isCapacitorNative()) return;

  window.__saveFileNative = async function (uint8Array, filename) {
    var plugins = window.Capacitor.Plugins || {};
    var Filesystem = plugins.Filesystem;
    var Share = plugins.Share;
    if (!Filesystem || !Share) {
      throw new Error("Plugins nativos de archivos no disponibles");
    }

    var safeName = String(filename || "archivo").replace(/[^a-zA-Z0-9._-]/g, "_");
    var base64 = uint8ToBase64(uint8Array);

    var result = await Filesystem.writeFile({
      path: safeName,
      data: base64,
      directory: "CACHE",
      recursive: true
    });

    await Share.share({
      title: safeName,
      files: [result.uri],
      dialogTitle: "Guardar o abrir " + safeName
    });
  };
})();
