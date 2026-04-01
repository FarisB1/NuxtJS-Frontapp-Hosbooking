import { useVersion } from '@/hooks';

export default function VersionBadge() {
    const { version, isProd } = useVersion();
    if (isProd) return null;
    return (
        <div style={{
            position: 'fixed',
            right: 8,
            bottom: 8,
            fontSize: 12,
            background: '#000',
            color: '#fff',
            padding: '2px 6px',
            borderRadius: 4,
            opacity: 0.6,
            zIndex: 99999
        }}>
            v{version}
        </div>
    );
}