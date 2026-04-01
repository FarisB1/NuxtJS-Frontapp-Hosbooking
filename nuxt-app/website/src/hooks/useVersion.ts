export function useVersion() {
    const version = import.meta.env.VITE_APP_VERSION ?? 'dev';
    const mode = import.meta.env.MODE;
    const isProd = mode === 'production';
    return { version, mode, isProd };
}