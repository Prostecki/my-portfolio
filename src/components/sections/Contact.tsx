"use client"

import * as React from "react"
import { motion, useReducedMotion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent } from "@/components/ui/card"
import { Send, Mail, MapPin, Phone, Loader2, Copy, Check, CheckCircle2 } from "lucide-react"
import { toast } from "sonner"
import { contactSchema } from "@/lib/contact-schema"

const EMAIL = "mark.taratynov@gmail.com"

type ContactInfoItem = {
    icon: React.ReactNode
    label: string
    value: string
    href?: string
}

export function Contact() {
    const [isSubmitting, setIsSubmitting] = React.useState(false)
    const [errors, setErrors] = React.useState<Record<string, string>>({})
    const [sent, setSent] = React.useState(false)
    const [copied, setCopied] = React.useState(false)
    const shouldReduceMotion = useReducedMotion()

    // Errors are set on submit; keeping them visible while the user is already
    // fixing the field makes the form feel broken.
    const clearError = React.useCallback((field: string) => {
        setErrors((prev) => {
            if (!prev[field]) return prev
            const next = { ...prev }
            delete next[field]
            return next
        })
    }, [])

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        setIsSubmitting(true)
        setErrors({})

        try {
            const formData = new FormData(e.currentTarget)
            const data = {
                name: formData.get('name'),
                email: formData.get('email'),
                subject: formData.get('subject'),
                message: formData.get('message'),
                website: formData.get('website') ?? '',
            }

            // Validate on client side first
            const validationResult = contactSchema.safeParse(data)
            if (!validationResult.success) {
                const fieldErrors: Record<string, string> = {}
                const flattenedErrors = validationResult.error.flatten().fieldErrors
                Object.entries(flattenedErrors).forEach(([field, messages]) => {
                    if (field === 'website') return
                    if (Array.isArray(messages) && messages.length > 0) {
                        fieldErrors[field] = messages[0]
                    }
                })
                setErrors(fieldErrors)
                toast.error("Please check the form for errors.")
                setIsSubmitting(false)
                return
            }

            const response = await fetch('/api/contact', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data),
            })

            const responseData = await response.json()

            if (response.status === 422 && responseData.fields) {
                const fieldErrors: Record<string, string> = {}
                Object.entries(responseData.fields).forEach(([field, messages]) => {
                    if (field === 'website') return
                    if (Array.isArray(messages) && messages.length > 0) {
                        fieldErrors[field] = messages[0]
                    }
                })
                setErrors(fieldErrors)
                toast.error("Please check the form for errors.")
                return
            }

            if (!response.ok) {
                console.error("Server responded with error:", responseData)
                toast.error(responseData.error || "Failed to send message. Please try again later.")
                return
            }

            toast.success("Message sent! I'll get back to you soon.")
            setSent(true)
        } catch (error) {
            toast.error("Failed to send message. Please try again later.")
            console.error("Contact form error:", error)
        } finally {
            setIsSubmitting(false)
        }
    }

    const copyEmail = async () => {
        try {
            await navigator.clipboard.writeText(EMAIL)
            setCopied(true)
            window.setTimeout(() => setCopied(false), 2000)
        } catch {
            toast.error("Couldn't copy. Please select the address manually.")
        }
    }

    const contactInfo: ContactInfoItem[] = [
        {
            icon: <Mail className="h-5 w-5" aria-hidden="true" />,
            label: "Email",
            value: EMAIL,
            href: `mailto:${EMAIL}`,
        },
        {
            icon: <Phone className="h-5 w-5" aria-hidden="true" />,
            label: "Phone",
            value: "+46 70 493 71 31",
            href: "tel:+46704937131",
        },
        {
            icon: <MapPin className="h-5 w-5" aria-hidden="true" />,
            label: "Location",
            value: "Stockholm, Sweden",
        },
    ]

    return (
        <section id="contact" aria-labelledby="contact-heading" className="py-16 md:py-20 xl:py-24 px-4">
            <div className="max-w-4xl mx-auto space-y-12 xl:space-y-16">
                <motion.div
                    initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                    className="text-center"
                >
                    <h2 id="contact-heading" className="text-3xl md:text-5xl font-bold tracking-tighter mb-4">Get In Touch</h2>
                    <div className="h-1 w-20 bg-primary mb-4 mx-auto" aria-hidden="true" />
                    <p className="text-muted-foreground text-lg">Have a project in mind or just want to say hello?</p>
                </motion.div>

                <div className="grid md:grid-cols-[5fr_6fr] gap-8 md:gap-10 xl:gap-14">
                    <motion.div
                        initial={{ opacity: 0, x: shouldReduceMotion ? 0 : -30 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6, delay: 0.2 }}
                        className="min-w-0 space-y-3 md:self-start"
                    >
                        {contactInfo.map((item) => (
                            <div
                                key={item.label}
                                className="group flex items-center gap-4 rounded-xl border border-border/60 bg-gradient-to-b from-card/70 to-card/20 p-4 shadow-sm shadow-black/5 transition-colors hover:border-primary/40 dark:shadow-black/30"
                            >
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                                    {item.icon}
                                </div>
                                <div className="min-w-0 flex-1">
                                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-widest">{item.label}</p>
                                    {item.href ? (
                                        <a
                                            href={item.href}
                                            className="block truncate font-medium text-sm md:text-base hover:text-primary transition-colors"
                                        >
                                            {item.value}
                                        </a>
                                    ) : (
                                        <p className="font-medium text-sm md:text-base">{item.value}</p>
                                    )}
                                </div>
                                {item.label === "Email" && (
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon-sm"
                                        onClick={copyEmail}
                                        aria-label={copied ? "Email address copied" : "Copy email address"}
                                    >
                                        {copied
                                            ? <Check className="h-4 w-4 text-emerald-500" aria-hidden="true" />
                                            : <Copy className="h-4 w-4" aria-hidden="true" />}
                                    </Button>
                                )}
                            </div>
                        ))}
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, x: shouldReduceMotion ? 0 : 30 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6, delay: 0.4 }}
                        className="min-w-0"
                    >
                        <Card className="border border-border/60 bg-gradient-to-b from-card/70 to-card/20 py-0 shadow-lg shadow-black/5 dark:shadow-black/40">
                            <CardContent className="p-6 md:p-8">
                                {sent ? (
                                    <div role="status" className="flex flex-col items-center gap-4 py-10 text-center">
                                        <CheckCircle2 className="h-10 w-10 text-emerald-500" aria-hidden="true" />
                                        <div className="space-y-1">
                                            <p className="text-xl font-bold">Message sent</p>
                                            <p className="text-sm text-muted-foreground">Thanks for reaching out. I&apos;ll get back to you soon.</p>
                                        </div>
                                        <Button type="button" variant="outline" onClick={() => setSent(false)}>
                                            Send another
                                        </Button>
                                    </div>
                                ) : (
                                <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                                    {/* Honeypot — hidden from real users, bots fill this */}
                                    <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
                                        <label htmlFor="website">Website</label>
                                        <input
                                            type="text"
                                            id="website"
                                            name="website"
                                            tabIndex={-1}
                                            autoComplete="off"
                                        />
                                    </div>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                                        <div className="space-y-3">
                                            <label htmlFor="name" className="block text-sm font-medium">Name</label>
                                            <Input
                                                id="name"
                                                name="name"
                                                placeholder="Your name"
                                                required
                                                disabled={isSubmitting}
                                                autoComplete="name"
                                                onChange={() => clearError("name")}
                                                aria-invalid={!!errors.name}
                                                aria-describedby={errors.name ? "name-error" : undefined}
                                                className="h-11 rounded-lg bg-background shadow-sm hover:border-primary/40"
                                            />
                                            {errors.name && (
                                                <p id="name-error" className="text-sm text-red-500 font-medium">{errors.name}</p>
                                            )}
                                        </div>
                                        <div className="space-y-3">
                                            <label htmlFor="email" className="block text-sm font-medium">Email</label>
                                            <Input
                                                id="email"
                                                name="email"
                                                type="email"
                                                placeholder="you@example.com"
                                                required
                                                disabled={isSubmitting}
                                                autoComplete="email"
                                                onChange={() => clearError("email")}
                                                aria-invalid={!!errors.email}
                                                aria-describedby={errors.email ? "email-error" : undefined}
                                                className="h-11 rounded-lg bg-background shadow-sm hover:border-primary/40"
                                            />
                                            {errors.email && (
                                                <p id="email-error" className="text-sm text-red-500 font-medium">{errors.email}</p>
                                            )}
                                        </div>
                                    </div>
                                    <div className="space-y-3">
                                        <label htmlFor="subject" className="block text-sm font-medium">
                                            Subject <span className="font-normal text-muted-foreground">(optional)</span>
                                        </label>
                                        <Input
                                            id="subject"
                                            name="subject"
                                            placeholder="What is this about?"
                                            disabled={isSubmitting}
                                            autoComplete="off"
                                            onChange={() => clearError("subject")}
                                            aria-invalid={!!errors.subject}
                                            aria-describedby={errors.subject ? "subject-error" : undefined}
                                            className="h-11 rounded-lg bg-background shadow-sm hover:border-primary/40"
                                        />
                                        {errors.subject && (
                                            <p id="subject-error" className="text-sm text-red-500 font-medium">{errors.subject}</p>
                                        )}
                                    </div>
                                    <div className="space-y-3">
                                        <label htmlFor="message" className="block text-sm font-medium">Message</label>
                                        <Textarea
                                            id="message"
                                            name="message"
                                            placeholder="Tell me a bit about your project or idea…"
                                            required
                                            disabled={isSubmitting}
                                            autoComplete="off"
                                            onChange={() => clearError("message")}
                                            aria-invalid={!!errors.message}
                                            aria-describedby={errors.message ? "message-error" : undefined}
                                            className="min-h-[150px] rounded-lg bg-background shadow-sm hover:border-primary/40 resize-none"
                                        />
                                        {errors.message && (
                                            <p id="message-error" className="text-sm text-red-500 font-medium">{errors.message}</p>
                                        )}
                                    </div>
                                    <div className="flex sm:justify-end">
                                        <Button
                                            type="submit"
                                            size="lg"
                                            disabled={isSubmitting}
                                            className="w-full sm:w-auto rounded-lg px-6 shadow-md shadow-primary/20 transition-all hover:-translate-y-0.5 disabled:opacity-50"
                                        >
                                            {isSubmitting
                                                ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" /> Sending...</>
                                                : <>Send Message <Send className="ml-2 h-4 w-4" aria-hidden="true" /></>
                                            }
                                        </Button>
                                    </div>
                                </form>
                                )}
                            </CardContent>
                        </Card>
                    </motion.div>
                </div>
            </div>
        </section>
    )
}
