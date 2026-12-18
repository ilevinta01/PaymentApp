import { useEffect, useState } from "react";
import { useT } from "../i18n";

const ru = {
  offline: "Нет подключения к интернету — некоторые действия могут быть недоступны.",
};
const ro: typeof ru = {
  offline: "Nu există conexiune la internet — unele acțiuni pot fi indisponibile.",
};

export default function OfflineBanner() {
  const t = useT({ ru, ro });
  const [isOffline, setIsOffline] = useState(!navigator.onLine);

  useEffect(() => {
    const goOnline = () => setIsOffline(false);
    const goOffline = () => setIsOffline(true);
    window.addEventListener("online", goOnline);
    window.addEventListener("offline", goOffline);
    return () => {
      window.removeEventListener("online", goOnline);
      window.removeEventListener("offline", goOffline);
    };
  }, []);

  if (!isOffline) return null;

  return <div className="bg-amber-500 text-white text-sm text-center py-1.5 px-4">{t.offline}</div>;
}
