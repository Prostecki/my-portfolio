"use client"

import * as React from "react"
import { Canvas, useFrame } from "@react-three/fiber"
import { Points, PointMaterial } from "@react-three/drei"
import * as THREE from "three"
// @ts-expect-error maath types are not available
import * as random from "maath/random/dist/maath-random.esm"
import { useTheme } from "next-themes"
import { useReducedMotion } from "framer-motion"

interface StarFieldProps {
    [key: string]: unknown
}

function StarField(props: StarFieldProps) {
    const nearRef = React.useRef<THREE.Points>(null)
    const midRef = React.useRef<THREE.Points>(null)
    const farRef = React.useRef<THREE.Points>(null)
    const { resolvedTheme } = useTheme()
    const isDark = resolvedTheme === "dark"

    // Each layer needs its own buffer — sharing one renders the same stars
    // twice in the exact same place instead of building depth.
    const [nearStars] = React.useState(() => random.inSphere(new Float32Array(6000), { radius: 1.5 }))
    const [midStars] = React.useState(() => random.inSphere(new Float32Array(3000), { radius: 2.0 }))
    const [distantStars] = React.useState(() => random.inSphere(new Float32Array(3000), { radius: 2.5 }))

    useFrame((state, delta) => {
        // Slightly different rates per layer produce the parallax drift.
        if (nearRef.current) {
            nearRef.current.rotation.x -= delta / 15
            nearRef.current.rotation.y -= delta / 20
        }
        if (midRef.current) {
            midRef.current.rotation.x -= delta / 22
            midRef.current.rotation.y -= delta / 28
        }
        if (farRef.current) {
            farRef.current.rotation.x -= delta / 40
            farRef.current.rotation.y -= delta / 50
        }
    })

    return (
        <group rotation={[0, 0, Math.PI / 4]}>
            <Points ref={nearRef} positions={nearStars} stride={3} frustumCulled={false} {...props}>
                <PointMaterial
                    transparent
                    color={isDark ? "#8b5cf6" : "#6d28d9"}
                    size={0.003}
                    sizeAttenuation={true}
                    depthWrite={false}
                />
            </Points>
            <Points ref={midRef} positions={midStars} stride={3} frustumCulled={false}>
                <PointMaterial
                    transparent
                    color={isDark ? "#3b82f6" : "#2563eb"}
                    size={0.002}
                    sizeAttenuation={true}
                    depthWrite={false}
                />
            </Points>
            <Points ref={farRef} positions={distantStars} stride={3} frustumCulled={false}>
                <PointMaterial
                    transparent
                    color={isDark ? "#ffffff" : "#000000"}
                    size={0.001}
                    sizeAttenuation={true}
                    depthWrite={false}
                    opacity={isDark ? 0.4 : 0.2}
                />
            </Points>
        </group>
    )
}

export function BackgroundCanvas() {
    const [mounted, setMounted] = React.useState(false)
    const [inView, setInView] = React.useState(true)
    const hostRef = React.useRef<HTMLDivElement>(null)
    const shouldReduceMotion = useReducedMotion()

    React.useEffect(() => {
        setMounted(true)
    }, [])

    // The scene animates continuously, so it must stop consuming GPU and
    // battery once the hero is scrolled past.
    React.useEffect(() => {
        const host = hostRef.current
        if (!host || typeof IntersectionObserver === "undefined") return

        const observer = new IntersectionObserver(
            ([entry]) => setInView(entry.isIntersecting),
            { rootMargin: "200px" },
        )
        observer.observe(host)
        return () => observer.disconnect()
    }, [mounted])

    if (shouldReduceMotion) return null

    return (
        <div ref={hostRef} className="absolute inset-0 -z-10 h-full w-full">
            {mounted && inView && (
                <Canvas camera={{ position: [0, 0, 1] }} dpr={[1, 1.5]}>
                    <React.Suspense fallback={null}>
                        <StarField />
                    </React.Suspense>
                </Canvas>
            )}
        </div>
    )
}
