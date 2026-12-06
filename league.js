import { getFirestore, collection, query, getDocs, doc, setDoc, getDoc, increment, orderBy, limit } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

export function initBascotaLeague(app, auth) {
  const db = getFirestore(app);

  // 1. إضافة نقاط للعميل مع كل طلب (1 ج.م = 10 نقاط)
  window.awardLeaguePoints = async (user, orderTotal, items) => {
    if (!user) return;
    const pointsEarned = Math.round(orderTotal * 10);
    const userRef = doc(db, "league_users", user.uid);
    const snap = await getDoc(userRef);
    const displayName = user.displayName || user.email.split('@')[0];

    if (!snap.exists()) {
      await setDoc(userRef, {
        uid: user.uid,
        name: displayName,
        points: pointsEarned,
        ordersCount: 1,
        totalSpent: orderTotal,
        favoriteItems: items.reduce((acc, i) => {
          acc[i.name] = (acc[i.name] || 0) + 1;
          return acc;
        }, {})
      });
    } else {
      const data = snap.data();
      const favs = data.favoriteItems || {};
      items.forEach(i => {
        favs[i.name] = (favs[i.name] || 0) + 1;
      });
      await setDoc(userRef, {
        name: displayName,
        points: increment(pointsEarned),
        ordersCount: increment(1),
        totalSpent: increment(orderTotal),
        favoriteItems: favs
      }, { merge: true });
    }
  };

  // 2. تحميل بيانات الدوري و Bascota Wrapped
  window.loadLeagueDashboard = async (lang = 'ar') => {
    const user = auth.currentUser;
    const guestBox = document.getElementById('leagueGuestBox');
    const memberBox = document.getElementById('leagueMemberBox');
    const lbContainer = document.getElementById('leagueLeaderboardList');

    try {
      const q = query(collection(db, "league_users"), orderBy("points", "desc"), limit(5));
      const snap = await getDocs(q);
      if (snap.empty) {
        lbContainer.innerHTML = `<p class="text-xs text-muted text-center py-3">${lang === 'ar' ? 'كن أول المتصدرين في دوري بسكوتة!' : 'Be the first to top Bascota League!'}</p>`;
      } else {
        let rank = 1;
        lbContainer.innerHTML = snap.docs.map(d => {
          const u = d.data();
          const medal = rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : `#${rank}`;
          rank++;
          return `
            <div class="cafe-input px-3.5 py-2.5 rounded-xl flex justify-between items-center text-xs">
              <div class="flex items-center gap-2.5">
                <span class="font-extrabold text-sm">${medal}</span>
                <span class="font-bold">${u.name}</span>
              </div>
              <span class="font-extrabold text-brand">${u.points} pts</span>
            </div>
          `;
        }).join('');
      }
    } catch (e) {
      console.error(e);
    }

    if (!user) {
      guestBox.classList.remove('hidden');
      memberBox.classList.add('hidden');
      return;
    }

    guestBox.classList.add('hidden');
    memberBox.classList.remove('hidden');

    const userSnap = await getDoc(doc(db, "league_users", user.uid));
    const data = userSnap.exists() ? userSnap.data() : { points: 0, ordersCount: 0, totalSpent: 0, favoriteItems: {} };

    let tier = { ar: "عضو مقرمش (Crispy)", en: "Crispy Member", next: 500 };
    if (data.points >= 2000) tier = { ar: "أسطورة بسكوتة (Legend)", en: "Bascota Legend", next: 5000 };
    else if (data.points >= 500) tier = { ar: "زبدة ذهبية (Golden Butter)", en: "Golden Butter", next: 2000 };

    document.getElementById('leagueUserName').textContent = user.displayName || user.email.split('@')[0];
    document.getElementById('leagueUserTier').textContent = tier[lang];
    document.getElementById('leagueUserPoints').textContent = `${data.points} pts`;

    const progress = Math.min(100, Math.round((data.points / tier.next) * 100));
    document.getElementById('leagueProgressBar').style.width = `${progress}%`;

    const favEntries = Object.entries(data.favoriteItems || {}).sort((a, b) => b[1] - a[1]);
    const topItem = favEntries.length > 0 ? favEntries[0][0] : (lang === 'ar' ? "لسه ماطلبتش!" : "No orders yet!");
    const topItemCount = favEntries.length > 0 ? favEntries[0][1] : 0;

    document.getElementById('wrappedTotalOrders').textContent = data.ordersCount || 0;
    document.getElementById('wrappedTopItem').textContent = topItem;
    document.getElementById('wrappedTopCount').textContent = topItemCount > 0 ? (lang === 'ar' ? `طلبته ${topItemCount} مرات` : `Ordered ${topItemCount} times`) : '';
    document.getElementById('wrappedVibe').textContent = data.points >= 1000
      ? (lang === 'ar' ? "عاشق بسكوتة الأصلي 💛" : "True Bascota Lover 💛")
      : (lang === 'ar' ? "مستكشف النكهات ✨" : "Flavor Explorer ✨");
  };
}
