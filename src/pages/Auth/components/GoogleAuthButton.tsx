import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axiosInstance from "axioss/index";
import useAuth from "hooks/useAuth";

// Google Identity Services ("Sign in with Google").
// The client ID comes from the backend (GOOGLE_CLIENT_ID env var), so it can be
// changed in Railway without rebuilding the site. No client ID = no button.

declare global {
    interface Window {
        google?: any;
    }
}

const GIS_SRC = "https://accounts.google.com/gsi/client";
let gisPromise: Promise<void> | null = null;

function loadGis(): Promise<void> {
    if (window.google?.accounts?.id) return Promise.resolve();
    if (gisPromise) return gisPromise;
    gisPromise = new Promise((resolve, reject) => {
        const s = document.createElement("script");
        s.src = GIS_SRC;
        s.async = true;
        s.defer = true;
        s.onload = () => resolve();
        s.onerror = () => { gisPromise = null; reject(new Error("Google script failed to load")); };
        document.head.appendChild(s);
    });
    return gisPromise;
}

let clientIdPromise: Promise<string> | null = null;
function getClientId(): Promise<string> {
    if (!clientIdPromise) {
        clientIdPromise = axiosInstance
            .get("user/google/config/")
            .then(r => (r?.data?.client_id as string) || "")
            .catch(() => { clientIdPromise = null; return ""; });
    }
    return clientIdPromise;
}

type Props = {
    mode: "signin" | "signup";
    width?: number;
    dividerPosition?: "top" | "bottom";
};

const GoogleAuthButton = ({ mode, width = 405, dividerPosition = "top" }: Props) => {
    const { setAccessToken, setCSRFToken } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const fromLocation = location?.state?.from?.pathname || "/profile";
    const buttonRef = useRef<HTMLDivElement>(null);
    const [enabled, setEnabled] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        let cancelled = false;

        const handleCredential = async (resp: { credential?: string }) => {
            if (!resp?.credential) return;
            setError("");
            setLoading(true);
            try {
                const response = await axiosInstance.post("user/google/", { credential: resp.credential });
                localStorage.setItem("access_token", response?.data?.access_token);
                setAccessToken(response?.data?.access_token);
                setCSRFToken(response.headers["x-csrftoken"]);
                navigate(fromLocation, { replace: true });
            } catch (e) {
                console.log(e);
                setError("Google ilə daxil olmaq alınmadı. Yenidən cəhd edin.");
            } finally {
                setLoading(false);
            }
        };

        (async () => {
            const clientId = await getClientId();
            if (cancelled || !clientId) return;
            try {
                await loadGis();
            } catch {
                return;
            }
            if (cancelled || !buttonRef.current || !window.google?.accounts?.id) return;
            window.google.accounts.id.initialize({
                client_id: clientId,
                callback: handleCredential,
                ux_mode: "popup",
                auto_select: false,
                cancel_on_tap_outside: true,
            });
            buttonRef.current.innerHTML = "";
            window.google.accounts.id.renderButton(buttonRef.current, {
                type: "standard",
                theme: "outline",
                size: "large",
                shape: "pill",
                text: mode === "signup" ? "signup_with" : "signin_with",
                logo_alignment: "center",
                width,
                locale: "az",
            });
            setEnabled(true);
        })();

        return () => { cancelled = true; };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [mode]);

    const divider = (
        <div className="flex items-center gap-3 text-qss-inputText text-sm">
            <span className="h-px flex-1 bg-gray-200" />
            <span>və ya</span>
            <span className="h-px flex-1 bg-gray-200" />
        </div>
    );

    return (
        <div className={enabled ? "flex flex-col gap-3" : "hidden"} style={{ width }}>
            {dividerPosition === "top" && divider}
            <div ref={buttonRef} className={`flex justify-center ${loading ? "opacity-50 pointer-events-none" : ""}`} />
            {loading && <p className="text-center text-sm text-qss-secondary">Yüklənir...</p>}
            {error && <p className="text-red-500 text-center">{error}</p>}
            {dividerPosition === "bottom" && divider}
        </div>
    );
};

export default GoogleAuthButton;
