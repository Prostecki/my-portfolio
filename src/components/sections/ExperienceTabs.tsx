"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Calendar,
  MapPin,
  Briefcase,
  GraduationCap,
  ExternalLink,
  ChevronDown,
} from "lucide-react";
import {
  type ExperienceEntry,
  type EducationEntry,
} from "./experience-data";

const PANEL_DURATION = 0.35;
const PANEL_EASE = [0.4, 0, 0.2, 1] as const;

function ExperienceCard({
  exp,
  open,
  onToggle,
}: {
  exp: ExperienceEntry;
  open: boolean;
  onToggle: () => void;
}) {
  const panelId = useId();
  const latest = exp.roles[0];
  const reduceMotion = useReducedMotion();
  const cardRef = useRef<HTMLDivElement>(null);
  const wasOpen = useRef(open);

  // Opening a card collapses the previous one at the same time, which can push
  // this card's header above the fixed nav. Bring it back once the motion ends.
  useEffect(() => {
    const justOpened = open && !wasOpen.current;
    wasOpen.current = open;
    if (!justOpened) return;
    const timer = window.setTimeout(
      () => {
        const el = cardRef.current;
        if (el && el.getBoundingClientRect().top < 80) {
          el.scrollIntoView({
            behavior: reduceMotion ? "auto" : "smooth",
            block: "start",
          });
        }
      },
      reduceMotion ? 0 : PANEL_DURATION * 1000 + 50,
    );
    return () => window.clearTimeout(timer);
  }, [open, reduceMotion]);

  return (
    <Card
      ref={cardRef}
      className="scroll-mt-24 border border-muted-foreground/10 bg-card/30 hover:border-primary/30 transition-colors group"
    >
      <CardContent className="p-5 md:p-8 xl:p-10">
        <div className="flex flex-col">
          <button
            type="button"
            onClick={onToggle}
            aria-expanded={open}
            aria-controls={panelId}
            className="flex w-full items-start gap-4 rounded-lg text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <div className="rounded-xl bg-white p-2 shadow-sm flex items-center justify-center shrink-0 w-12 h-12 border border-black/5 overflow-hidden">
              {exp.logo ? (
                <Image
                  src={exp.logo}
                  alt={`${exp.company} logo`}
                  width={48}
                  height={48}
                  className="w-full h-full object-contain"
                />
              ) : (
                <Briefcase className="h-6 w-6 text-slate-800" aria-hidden="true" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="text-2xl font-bold">{exp.company}</h3>
              <p className="text-muted-foreground text-sm flex items-center gap-1 mt-1">
                <MapPin className="h-3 w-3" aria-hidden="true" /> {exp.location}
              </p>
              {!open && latest && (
                <p className="mt-2 text-sm text-muted-foreground">
                  <span className="font-medium text-foreground/90">
                    {latest.title}
                  </span>{" "}
                  · {latest.period} · {latest.duration}
                </p>
              )}
            </div>
            <ChevronDown
              className={`mt-1 h-5 w-5 shrink-0 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`}
              aria-hidden="true"
            />
          </button>

          <motion.div
            id={panelId}
            initial={false}
            animate={{ height: open ? "auto" : 0, opacity: open ? 1 : 0 }}
            transition={{
              duration: reduceMotion ? 0 : PANEL_DURATION,
              ease: PANEL_EASE,
            }}
            style={{ overflow: "hidden" }}
            // Collapsed content stays in the DOM but is unreachable by
            // keyboard and assistive tech.
            inert={!open}
          >
            <div className="pt-8">
                  <div className="relative space-y-10 pl-6 md:pl-8">
                    {exp.roles.length > 1 && (
                      <div
                        className="absolute left-[11px] md:left-[15px] top-2 bottom-2 w-0.5 bg-muted-foreground/20"
                        aria-hidden="true"
                      />
                    )}

                    {exp.roles.map((role) => (
                      <div key={role.title} className="relative">
                        {exp.roles.length > 1 && (
                          <div
                            className="absolute -left-[19px] md:-left-[23px] top-2 w-3 h-3 rounded-full bg-background border-2 border-primary z-10"
                            aria-hidden="true"
                          />
                        )}

                        <div className="space-y-4">
                          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div className="flex flex-wrap items-center gap-3">
                              <h4 className="text-xl font-bold text-foreground/90">
                                {role.title}
                              </h4>
                              {role.type && (
                                <Badge
                                  variant="outline"
                                  className="text-xs uppercase tracking-wider font-semibold"
                                >
                                  {role.type}
                                </Badge>
                              )}
                            </div>
                            <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground bg-muted/30 px-3 py-1 rounded-full w-fit shrink-0">
                              <Calendar
                                className="h-3 w-3"
                                aria-hidden="true"
                              />
                              <span>
                                {role.period} · {role.duration}
                              </span>
                            </div>
                          </div>

                          {role.location && (
                            <p className="text-sm text-muted-foreground flex items-center gap-1">
                              <MapPin
                                className="h-3 w-3"
                                aria-hidden="true"
                              />{" "}
                              {role.location}
                            </p>
                          )}

                          {role.description && (
                            <p className="text-sm text-muted-foreground leading-relaxed max-w-2xl">
                              {role.description}
                            </p>
                          )}

                          {role.bullets && (
                            <ul className="text-sm text-muted-foreground leading-relaxed max-w-2xl list-disc list-outside ml-4 space-y-2 marker:text-primary/50">
                              {role.bullets.map((bullet, bIndex) => (
                                <li key={bIndex}>{bullet}</li>
                              ))}
                            </ul>
                          )}

                          {role.link && (
                            <a
                              href={role.link.href}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline font-medium"
                            >
                              <ExternalLink
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                              {role.link.label}
                            </a>
                          )}

                          <div className="flex flex-wrap gap-2 pt-2">
                            {role.skills.map((skill) => (
                              <Badge
                                key={skill}
                                variant="secondary"
                                className="text-xs uppercase font-bold tracking-widest bg-primary/5 text-primary border border-primary/10"
                              >
                                {skill}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
            </div>
          </motion.div>
        </div>
      </CardContent>
    </Card>
  );
}

export function ExperienceTabs({
  experiences,
  education,
}: {
  experiences: ExperienceEntry[];
  education: EducationEntry[];
}) {
  // One card open at a time; the most recent role starts expanded.
  const [openCompany, setOpenCompany] = useState<string | null>(
    experiences[0]?.company ?? null,
  );

  return (
    <Tabs defaultValue="work" className="w-full">
      <div className="flex justify-center md:justify-start mb-12">
        <TabsList className="bg-muted/50 p-1 h-12 rounded-full border border-muted-foreground/10">
          <TabsTrigger
            value="work"
            className="rounded-full px-8 h-10 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground transition-colors uppercase text-xs font-bold tracking-widest"
          >
            Work Experience
          </TabsTrigger>
          <TabsTrigger
            value="education"
            className="rounded-full px-8 h-10 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground transition-colors uppercase text-xs font-bold tracking-widest"
          >
            Education
          </TabsTrigger>
        </TabsList>
      </div>

      <TabsContent value="work" className="space-y-4 md:space-y-6 xl:space-y-8">
        {experiences.map((exp, index) => (
          <motion.div
            key={exp.company}
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
          >
            <ExperienceCard
              exp={exp}
              open={openCompany === exp.company}
              onToggle={() =>
                setOpenCompany((current) =>
                  current === exp.company ? null : exp.company,
                )
              }
            />
          </motion.div>
        ))}
      </TabsContent>

      <TabsContent value="education" className="space-y-8">
        {education.map((edu, index) => (
          <motion.div
            key={edu.title}
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
          >
            <Card className="border border-muted-foreground/10 bg-card/30 hover:border-primary/30 transition-colors group">
              <CardContent className="p-8">
                <div className="grid md:grid-cols-4 gap-6">
                  <div className="md:col-span-1 space-y-2">
                    <div className="flex items-start gap-2 text-primary font-bold">
                      <GraduationCap
                        className="h-4 w-4 shrink-0 mt-1"
                        aria-hidden="true"
                      />
                      <span className="break-words">{edu.school}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Calendar className="h-3 w-3" aria-hidden="true" />
                      <span>{edu.period}</span>
                    </div>
                  </div>

                  <div className="md:col-span-3 space-y-4">
                    <h3 className="text-xl font-bold group-hover:text-primary transition-colors">
                      {edu.title}
                    </h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {edu.description}
                    </p>
                    {edu.link && (
                      <a
                        href={edu.link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline font-medium"
                      >
                        <ExternalLink
                          className="h-3.5 w-3.5"
                          aria-hidden="true"
                        />
                        {edu.link.label}
                      </a>
                    )}
                    <div className="flex flex-wrap gap-2">
                      {edu.skills.map((skill) => (
                        <Badge
                          key={skill}
                          variant="secondary"
                          className="text-xs uppercase font-bold tracking-widest bg-primary/5 text-primary border border-primary/10"
                        >
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </TabsContent>
    </Tabs>
  );
}
