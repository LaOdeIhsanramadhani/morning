(function () {
  if (!window.FIREBASE_CONFIG || !window.FIREBASE_CONFIG.apiKey) {
    console.warn("Firebase config belum diisi.");
    return;
  }

  if (!firebase.apps.length) {
    firebase.initializeApp(window.FIREBASE_CONFIG);
  }

  const db = firebase.database();

  window.MorningFirebase = {
    async saveMorningCheckin(payload) {
      const ref = db.ref("morning_checkins").push();
      await ref.set({
        ...payload,
        serverTimestamp: firebase.database.ServerValue.TIMESTAMP
      });
      return ref.key;
    },

    async saveLittleWish(payload) {
      const ref = db.ref("little_wishes").push();
      await ref.set({
        ...payload,
        serverTimestamp: firebase.database.ServerValue.TIMESTAMP
      });
      return ref.key;
    }
  };
})();