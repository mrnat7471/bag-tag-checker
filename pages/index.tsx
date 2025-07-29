import { useEffect, useRef, useState } from 'react'
import { Html5Qrcode, Html5QrcodeScanner, Html5QrcodeSupportedFormats } from 'html5-qrcode'

export default function Home() {
    const [bagTags, setBagTags] = useState<string[]>([])
    const [input, setInput] = useState('')
    const [duplicate, setDuplicate] = useState(false)
    const [scanning, setScanning] = useState(false)

    const inputRef = useRef<HTMLInputElement>(null)
    const scannerRef = useRef<Html5Qrcode | null>(null)

    const normaliseTag = (raw: string) => {
        const digitsOnly = raw.replace(/\D/g, '')
        return digitsOnly.slice(-4)
    }

    const handleAddTag = () => {
        const trimmed = input.trim()
        if (!trimmed) return

        const finalTag = normaliseTag(trimmed)

        if (bagTags.includes(finalTag)) {
            setDuplicate(true)
        } else {
            setBagTags([...bagTags, finalTag])
            setDuplicate(false)
            setInput('')
        }

        inputRef.current?.focus()
    }

    const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') handleAddTag()
    }

    const startScanner = async () => {
        if (scanning) return

        const cameraId = 'html5-qrcode-camera'
        setScanning(true)

        const config = {
            fps: 10,
            qrbox: { width: 250, height: 250 },
            formatsToSupport: [Html5QrcodeSupportedFormats.CODE_128, Html5QrcodeSupportedFormats.CODE_39, Html5QrcodeSupportedFormats.EAN_13],
        }

        const qrCodeScanner = new Html5Qrcode(cameraId, /* verbose= */ true)
        scannerRef.current = qrCodeScanner

        try {
            const devices = await Html5Qrcode.getCameras()
            const backCamera = devices.find(device => device.label.toLowerCase().includes('back')) || devices[0]

            await qrCodeScanner.start(
                { deviceId: { exact: backCamera.id } },
                config,
                (decodedText) => {
                    setInput(decodedText)
                    handleAddTag()
                },
                (errorMessage) => {
                    // Ignore scan errors
                }
            )
        } catch (err) {
            console.error('Camera start error:', err)
        }
    }

    const stopScanner = async () => {
        if (scannerRef.current) {
            await scannerRef.current.stop()
            await scannerRef.current.clear()
            scannerRef.current = null
        }
        setScanning(false)
    }

    useEffect(() => {
        inputRef.current?.focus()

        return () => {
            stopScanner()
        }
    }, [])

    return (
        <main className="min-h-screen bg-gray-100 text-black p-4">
            <h1 className="text-2xl font-bold mb-4 text-center">Bag Tag Checker</h1>

            <input
                ref={inputRef}
                type="text"
                inputMode="numeric"
                className="w-full text-lg p-3 border border-gray-300 rounded mb-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Scan or enter bag tag"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyPress}
                autoFocus
                autoComplete="off"
            />

            <div className="flex flex-col sm:flex-row gap-2 mb-4">
                <button
                    className="w-full bg-blue-600 text-white text-lg px-4 py-3 rounded active:bg-blue-700"
                    onClick={handleAddTag}
                >
                    Add Tag
                </button>

                {!scanning ? (
                    <button
                        className="w-full bg-green-600 text-white text-lg px-4 py-3 rounded active:bg-green-700"
                        onClick={startScanner}
                    >
                        📷 Start Scanner
                    </button>
                ) : (
                    <button
                        className="w-full bg-red-600 text-white text-lg px-4 py-3 rounded active:bg-red-700"
                        onClick={stopScanner}
                    >
                        ❌ Stop Scanner
                    </button>
                )}
            </div>

            {duplicate && (
                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4 text-center font-semibold text-lg">
                    ⚠️ Duplicate tag <span className="underline">{normaliseTag(input)}</span> already added!
                </div>
            )}

            <div
                id="html5-qrcode-camera"
                className={`mb-4 transition-all duration-300 ${scanning ? 'h-64' : 'h-0 overflow-hidden'}`}
            />

            <div className="overflow-x-auto">
                <table className="w-full bg-white text-black shadow rounded text-left">
                    <thead>
                    <tr className="bg-gray-200">
                        <th className="p-2">#</th>
                        <th className="p-2">Bag Tag</th>
                    </tr>
                    </thead>
                    <tbody>
                    {bagTags.map((tag, idx) => (
                        <tr key={idx} className="border-t">
                            <td className="p-2">{idx + 1}</td>
                            <td className="p-2">{tag}</td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>
        </main>
    )
}
