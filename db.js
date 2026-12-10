/* NutriPlan - Camada de Persistência Local Estruturada (IndexedDB) */

const NutriDB = (function () {
  const DB_NAME = "NutriPlanDB";
  const DB_VERSION = 1;
  let dbInstance = null;

  function open() {
    return new Promise((resolve, reject) => {
      if (dbInstance) return resolve(dbInstance);

      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = (event) => {
        const db = event.target.result;

        // 1. Tabela de Usuários
        if (!db.objectStoreNames.contains("users")) {
          const userStore = db.createObjectStore("users", { keyPath: "email" });
          userStore.createIndex("name", "name", { unique: false });
        }

        // 2. Tabela de Alimentos
        if (!db.objectStoreNames.contains("foods")) {
          const foodStore = db.createObjectStore("foods", { keyPath: "id" });
          foodStore.createIndex("group", "group", { unique: false });
          foodStore.createIndex("barcode", "barcode", { unique: false });
        }

        // 3. Tabela de Registros Diários (Diário Alimentar)
        if (!db.objectStoreNames.contains("daily_logs")) {
          const logStore = db.createObjectStore("daily_logs", {
            keyPath: "id",
          });
          logStore.createIndex("user_date", ["userEmail", "date"], {
            unique: false,
          });
        }

        // 4. Tabela de Histórico de Peso e Medidas
        if (!db.objectStoreNames.contains("weight_history")) {
          const weightStore = db.createObjectStore("weight_history", {
            keyPath: "id",
            autoIncrement: true,
          });
          weightStore.createIndex("userEmail", "userEmail", { unique: false });
        }
      };

      request.onsuccess = (event) => {
        dbInstance = event.target.result;
        resolve(dbInstance);
      };

      request.onerror = (event) => {
        reject(event.target.error);
      };
    });
  }

  // Função genérica para salvar/atualizar um registro
  async function put(storeName, data) {
    const db = await open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, "readwrite");
      const store = tx.objectStore(storeName);
      const req = store.put(data);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  // Função genérica para buscar todos os registros de uma tabela
  async function getAll(storeName) {
    const db = await open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, "readonly");
      const store = tx.objectStore(storeName);
      const req = store.getAll();
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  // Função genérica para buscar por chave primária
  async function getByKey(storeName, key) {
    const db = await open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, "readonly");
      const store = tx.objectStore(storeName);
      const req = store.get(key);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  // Função genérica para remover um registro
  async function remove(storeName, key) {
    const db = await open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, "readwrite");
      const store = tx.objectStore(storeName);
      const req = store.delete(key);
      req.onsuccess = () => resolve(true);
      req.onerror = () => reject(req.error);
    });
  }

  // Popula a tabela 'foods' com o FOOD_DATABASE inicial se estiver vazia
  async function seedInitialData(defaultFoods) {
    const existingFoods = await getAll("foods");
    if (existingFoods.length === 0 && Array.isArray(defaultFoods)) {
      const db = await open();
      const tx = db.transaction("foods", "readwrite");
      const store = tx.objectStore("foods");
      defaultFoods.forEach((food) => store.put(food));
      return new Promise((resolve) => {
        tx.oncomplete = () => resolve(true);
      });
    }
    return false;
  }

  return {
    open,
    put,
    getAll,
    getByKey,
    remove,
    seedInitialData,
  };
})();
