import React from "react";
import { useLanguage } from "@/lib/LanguageContext";
import useSite from "@/hooks/useSite";
import { youtubeId } from "@/lib/video";
import SectionHeading from "@/components/shared/SectionHeading";
import Reveal from "@/components/shared/Reveal";

export default function VideoSection() {
  const { t } = useLanguage();
  const site = useSite();
  const video = site.home_video;
  if (!video) return null;
  const yt = youtubeId(video);

  return (
    <section className="section">
      <div className="container-lb">
        <SectionHeading
          align="center"
          eyebrow={t("videoSection.eyebrow")}
          title={t("videoSection.title")}
          subtitle={t("videoSection.subtitle")}
        />
        <Reveal className="overflow-hidden rounded-[2rem] bg-muted shadow-[0_40px_80px_-50px_rgba(0,0,0,0.5)] ring-1 ring-border">
          {yt ? (
            <div className="aspect-video w-full">
              <iframe
                className="h-full w-full"
                src={`https://www.youtube.com/embed/${yt}`}
                title={t("videoSection.title")}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          ) : (
            <video
              className="aspect-video w-full"
              src={video}
              controls
              playsInline
              preload="metadata"
            />
          )}
        </Reveal>
      </div>
    </section>
  );
}