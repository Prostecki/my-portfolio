"use client"

import * as React from "react"
import { motion } from "framer-motion"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Brain, Code2, Zap, Monitor, Award } from "lucide-react"
import { SKILL_LINKS } from "./skill-links"

const skillCategories = [
    {
        title: "AI / LLM",
        icon: <Brain className="h-6 w-6" />,
        skills: ["AI Agents", "Evals", "RAG", "MCP", "Structured Outputs", "Vertex AI", "Gemini", "Claude", "Google ADK"],
    },
    {
        title: "Backend",
        icon: <Code2 className="h-6 w-6" />,
        skills: ["Python", "FastAPI", "SQLAlchemy", "PostgreSQL", "SQL Server", "Node.js", "TypeScript", "Express.js", "SQL"],
    },
    {
        title: "Cloud / DevOps",
        icon: <Zap className="h-6 w-6" />,
        skills: ["GCP", "Cloud Run", "Cloud SQL", "Cloud Build", "IAM", "Azure", "Terraform", "Docker", "CI/CD", "Firebase", "WebSocket"],
    },
    {
        title: "Frontend",
        icon: <Monitor className="h-6 w-6" />,
        skills: ["React", "Next.js", "TypeScript", "Tailwind CSS", "JavaScript (ES6+)", "Framer Motion"],
    },
    {
        title: "Certifications",
        icon: <Award className="h-6 w-6" />,
        skills: [
            "Google Cloud Associate Cloud Engineer (2026)",
            "In preparation: Professional Cloud Architect",
        ],
    },
]

export function Skills() {
    return (
        <section id="skills" className="py-16 md:py-20 xl:py-24 px-4 overflow-hidden">
            <div className="max-w-4xl mx-auto space-y-12 xl:space-y-16">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                    className="text-center"
                >
                    <h2 className="text-3xl md:text-5xl font-bold tracking-tighter mb-4">Tech Stack</h2>
                    <p className="text-muted-foreground text-lg">Tools and technologies I work with daily</p>
                </motion.div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 xl:gap-8">
                    {skillCategories.map((category, index) => (
                        <motion.div
                            key={category.title}
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.5, delay: index * 0.1 }}
                        >
                            <Card className="h-full border border-muted-foreground/10 bg-card/50 overflow-hidden hover:border-primary/50 transition-colors group">
                                <CardContent className="p-6 md:p-8 xl:p-10 space-y-4 md:space-y-6">
                                    <div className="flex items-center gap-4">
                                        <div className="p-3 rounded-2xl bg-primary/10 text-primary group-hover:scale-110 transition-transform">
                                            {category.icon}
                                        </div>
                                        <h3 className="text-xl font-bold">{category.title}</h3>
                                    </div>

                                    <div className="flex flex-wrap gap-2">
                                        {category.skills.map((skill) => (
                                            <Badge
                                                key={skill}
                                                variant="secondary"
                                                asChild
                                                className="whitespace-normal text-left bg-muted-foreground/5 text-foreground/70 [a&]:hover:bg-primary [a&]:hover:text-primary-foreground transition-all cursor-pointer"
                                            >
                                                <a
                                                    href={SKILL_LINKS[skill]}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    aria-label={`${skill} documentation (opens in a new tab)`}
                                                >
                                                    {skill}
                                                </a>
                                            </Badge>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    )
}
