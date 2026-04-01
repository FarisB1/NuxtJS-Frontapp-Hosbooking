import {useEffect, useMemo, useRef} from 'react'

interface SaferPayWidgetProps {
    paymentData: { url: string }
}

const SaferPayWidget: React.FC<SaferPayWidgetProps> = ({ paymentData }) => {
    const iframeRef = useRef<HTMLIFrameElement>(null)

    const iframeUrl = useMemo(() => {
        const sep = paymentData.url.includes('?') ? '&' : '?'
        return `${paymentData.url}${sep}t=${Date.now()}`
    }, [paymentData.url])

    useEffect(() => {
        const handleMessage = (e: MessageEvent) => {
            if (e.data?.message === 'css' && iframeRef.current) {
                const h = e.data.height + 100
                iframeRef.current.style.height = `${h}px`
            }
        }

        window.addEventListener('message', handleMessage)
        return () => {
            window.removeEventListener('message', handleMessage)
        }
    }, [])

    return (
        <iframe
            ref={iframeRef}
            src={iframeUrl}
            name="fields-card-number"
            id="saferPayFrame"
            scrolling="no"
            style={{
                width: '100%',
                minHeight: '450px',
                border: 0,
                borderRadius: '0.3rem',
                backgroundColor: '#fff'
            }}
        />
    )
}

export default SaferPayWidget
