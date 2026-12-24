const db = new Promise((resolve, reject) => {
  const r = indexedDB.open("orbita-social", 1);
  r.onupgradeneeded = () => {
    for (const name of ["demo", "personal"])
      r.result.createObjectStore(name, { keyPath: "id" });
  };
  r.onsuccess = () => resolve(r.result);
  r.onerror = () => reject(r.error);
});
export async function transact(space, action) {
  const conn = await db;
  return new Promise((resolve, reject) => {
    const tx = conn.transaction(space, action ? "readwrite" : "readonly"),
      store = tx.objectStore(space);
    tx.onabort = () =>
      reject(tx.error || Error("No se pudo guardar en este navegador."));
    try {
      if (action) action(store);
      const request = store.getAll();
      tx.oncomplete = () => resolve(request.result);
    } catch (error) {
      tx.abort();
      reject(error);
    }
  });
}
export async function backup(posts) {
  return JSON.stringify({
    version: 1,
    posts: await Promise.all(
      posts.map(async (p) => ({
        ...p,
        files: await Promise.all(
          p.files.map(
            (file) =>
              new Promise((resolve, reject) => {
                const r = new FileReader();
                r.onload = () => resolve(r.result);
                r.onerror = () => reject(r.error);
                r.readAsDataURL(file);
              }),
          ),
        ),
      })),
    ),
  });
}
