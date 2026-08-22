"use client"

import * as React from "react"
import { motion, useReducedMotion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import Image from "next/image"
import { ArrowRight, MousePointer2 } from "lucide-react"
import { useHeavyVisuals } from "@/hooks/useHeavyVisuals"
import dynamic from "next/dynamic"

// Three.js and its react-three wrappers are ~350 KB gzipped / ~1.8 MB parsed.
// Statically importing them puts that in the first-load chunk for a purely
// decorative background, so load it after hydration instead.
const BackgroundCanvas = dynamic(
    () =>
        import("@/components/visuals/BackgroundCanvas").then(
            (m) => m.BackgroundCanvas,
        ),
    { ssr: false },
)

const EASE_CUSTOM = [0, 0.71, 0.2, 1.01] as const

const fadeUp = (delay: number) => ({
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.5, delay }
})

const scaleIn = (delay: number, initialScale = 0.9) => ({
    initial: { opacity: 0, scale: initialScale },
    animate: { opacity: 1, scale: 1 },
    transition: { duration: 0.5, delay }
})

export function Hero() {
    const shouldReduceMotion = useReducedMotion()
    // Gating here rather than inside BackgroundCanvas: the dynamic import only
    // fires when the element renders, so this is what keeps the Three.js chunk
    // off phones and Save-Data connections entirely.
    const allowHeavyVisuals = useHeavyVisuals()

    return (
        <section id="hero" aria-label="Hero" className="relative min-h-screen flex flex-col items-center justify-center pt-20 px-4 overflow-hidden">
            {allowHeavyVisuals && <BackgroundCanvas />}
            <div className="max-w-4xl w-full text-center space-y-8 relative z-10">
                <motion.div
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{
                        duration: 0.8,
                        delay: 0.1,
                        ease: EASE_CUSTOM
                    }}
                    className="flex justify-center"
                >
                    <div className="relative">
                        {/* 360-degree rotating glowing border ring */}
                        <div className="relative p-[4px] rounded-full overflow-hidden flex items-center justify-center shadow-2xl">
                            <motion.div
                                animate={{ rotate: 360 }}
                                transition={{
                                    duration: 3,
                                    repeat: shouldReduceMotion ? 0 : Infinity,
                                    ease: "linear"
                                }}
                                className="absolute inset-[-100%] bg-[conic-gradient(from_0deg,transparent_0_240deg,#3b82f6_300deg,hsl(var(--primary))_360deg)]"
                                aria-hidden="true"
                            />
                            <motion.div
                                animate={{ rotate: 360 }}
                                transition={{
                                    duration: 3,
                                    repeat: shouldReduceMotion ? 0 : Infinity,
                                    ease: "linear"
                                }}
                                className="absolute inset-[-100%] bg-[conic-gradient(from_0deg,transparent_0_240deg,#3b82f6_300deg,hsl(var(--primary))_360deg)] blur-[6px]"
                                aria-hidden="true"
                            />

                            <Avatar className="h-32 w-32 md:h-48 md:w-48 overflow-hidden relative z-10 bg-background rounded-full">
                                <Image
                                    src="/avatar.webp?v=2"
                                    alt="Mark Taratynov"
                                    width={192}
                                    height={192}
                                    priority
                                    unoptimized
                                    className="aspect-square h-full w-full object-cover grayscale transition-all duration-500 ease-out hover:grayscale-0 hover:scale-105 cursor-pointer"
                                />
                                <AvatarFallback>MT</AvatarFallback>
                            </Avatar>
                        </div>

                        <motion.div
                            animate={{
                                y: [0, -10, 0],
                            }}
                            transition={{
                                duration: 2,
                                repeat: shouldReduceMotion ? 0 : Infinity,
                                ease: "easeInOut"
                            }}
                            className="absolute -top-4 -right-4 bg-primary text-primary-foreground p-3 rounded-2xl shadow-lg hidden md:block z-20"
                        >
                            <MousePointer2 className="h-6 w-6" aria-hidden="true" />
                        </motion.div>
                    </div>
                </motion.div>

                <div className="space-y-4">
                    <motion.div
                        {...scaleIn(0.2)}
                        className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 text-emerald-500 text-xs font-bold uppercase tracking-wider mb-2 border border-emerald-500/20"
                    >
                        <span className="relative flex h-2 w-2" aria-hidden="true">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                        </span>
                        AI Developer @ Solvigo AI
                    </motion.div>

                    <motion.h1
                        {...fadeUp(0.3)}
                        className="text-4xl md:text-7xl font-bold tracking-tighter"
                    >
                        I&apos;m <span className="text-primary italic">Mark Taratynov</span>, <br className="hidden md:block" />
                        AI Developer &amp; Full-Stack Engineer
                    </motion.h1>

                    <motion.p
                        {...fadeUp(0.4)}
                        className="text-lg md:text-2xl text-muted-foreground max-w-2xl mx-auto"
                    >
                        Building end-to-end AI applications &amp; fullstack systems — autonomous agents, RAG pipelines,
                        React/TypeScript frontends, and Python/FastAPI backends deployed on GCP.
                    </motion.p>
                    <motion.p
                        {...fadeUp(0.45)}
                        className="text-sm md:text-base text-muted-foreground/80 max-w-xl mx-auto"
                    >
                        GCP Associate Cloud Engineer certified
                    </motion.p>
                </div>

                <motion.div
                    {...fadeUp(0.5)}
                    className="flex flex-col sm:flex-row items-center justify-center gap-4"
                >
                    <Button size="xl" className="rounded-full transition-all hover:scale-105 active:scale-95" asChild>
                        <a href="#projects">View My Work <ArrowRight className="ml-2 h-4 w-4" /></a>
                    </Button>
                    <Button size="xl" variant="outline" className="rounded-full transition-all hover:scale-105 active:scale-95" asChild>
                        <a href="#contact">Contact me!</a>
                    </Button>
                </motion.div>
            </div>

            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1, duration: 1 }}
                className="absolute bottom-10 left-1/2 -translate-x-1/2 hidden md:block"
            >
                <div className="w-6 h-10 border-2 border-muted-foreground/30 rounded-full flex justify-center p-1">
                    <motion.div
                        animate={{
                            y: [0, 12, 0],
                        }}
                        transition={{
                            duration: 1.5,
                            repeat: shouldReduceMotion ? 0 : Infinity,
                        }}
                        className="w-1 h-2 bg-muted-foreground/50 rounded-full"
                    />
                </div>
            </motion.div>
        </section>
    )
}
