import * as React from 'react';

interface SupportingStat {
  id: string;
  value: string;
  label: string;
  target?: number;
  prefix?: string;
  suffix?: string;
  noGrouping?: boolean;
}

const supportingStats: SupportingStat[] = [
  {
    id: 'projected-investment',
    value: 'R50 Billion',
    label: 'Projected Investment',
  },
  {
    id: 'jobs-created',
    value: '45,000',
    label: 'Jobs to be Created',
    target: 45000,
  },
  {
    id: 'registered-investors',
    value: '14+',
    label: 'Registered Investors',
    target: 14,
    suffix: '+',
  },
  {
    id: 'phase-one-completion',
    value: '2029',
    label: 'Phase 1 Completion',
    target: 2029,
    noGrouping: true,
  },
];

export interface IndustrialFootprintProps {
  hectares?: string;
  eyebrow?: string;
  label?: string;
  description?: string;
}

export function IndustrialFootprint({
  hectares = '1,600',
  eyebrow = 'Zone at a Glance',
  label = 'of Industrial Land',
  description = 'Serviced, shovel-ready industrial and logistics land along the Maputo Development Corridor',
}: IndustrialFootprintProps) {
  const statisticRef = React.useRef<HTMLElement | null>(null);
  const supportingStatsRef = React.useRef<HTMLDivElement | null>(null);
  const animationFrameRef = React.useRef<number | null>(null);
  const supportingAnimationFrameRefs = React.useRef<number[]>([]);
  const hasAnimatedRef = React.useRef(false);
  const hasAnimatedSupportingStatsRef = React.useRef(false);

  const targetHectares = React.useMemo(() => {
    return Number.parseInt(hectares.replace(/[^0-9]/g, ''), 10) || 0;
  }, [hectares]);

  const [animatedHectares, setAnimatedHectares] = React.useState(() => {
    return targetHectares > 0 ? '0' : hectares;
  });

  const [animatedSupportingStats, setAnimatedSupportingStats] = React.useState<Record<string, string>>(() => {
    return supportingStats.reduce<Record<string, string>>((accumulator, stat) => {
      accumulator[stat.id] = stat.target ? `${stat.prefix ?? ''}0${stat.suffix ?? ''}` : stat.value;
      return accumulator;
    }, {});
  });

  React.useEffect(() => {
    setAnimatedHectares(targetHectares > 0 ? '0' : hectares);
    hasAnimatedRef.current = false;
    const element = statisticRef.current;
    if (!element || targetHectares <= 0) {
      return undefined;
    }

    const formatHectares = (value: number) => new Intl.NumberFormat('en-US').format(value);
    const duration = 2000;
    const easeOutCubic = (progress: number) => 1 - Math.pow(1 - progress, 3);

    const startAnimation = () => {
      if (hasAnimatedRef.current) return;
      hasAnimatedRef.current = true;
      const startTime = performance.now();
      const tick = (currentTime: number) => {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const easedProgress = easeOutCubic(progress);
        const currentValue = Math.round(targetHectares * easedProgress);
        setAnimatedHectares(formatHectares(currentValue));
        if (progress < 1) {
          animationFrameRef.current = window.requestAnimationFrame(tick);
        } else {
          setAnimatedHectares(formatHectares(targetHectares));
        }
      };
      animationFrameRef.current = window.requestAnimationFrame(tick);
    };

    if (!('IntersectionObserver' in window)) {
      startAnimation();
      return () => {
        if (animationFrameRef.current !== null) {
          window.cancelAnimationFrame(animationFrameRef.current);
        }
      };
    }

    const observer = new IntersectionObserver(
      entries => {
        const entry = entries[0];
        if (entry?.isIntersecting) {
          startAnimation();
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    observer.observe(element);

    return () => {
      observer.disconnect();
      if (animationFrameRef.current !== null) {
        window.cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [hectares, targetHectares]);

  React.useEffect(() => {
    setAnimatedSupportingStats(() => {
      return supportingStats.reduce<Record<string, string>>((accumulator, stat) => {
        accumulator[stat.id] = stat.target ? `${stat.prefix ?? ''}0${stat.suffix ?? ''}` : stat.value;
        return accumulator;
      }, {});
    });
    hasAnimatedSupportingStatsRef.current = false;
    supportingAnimationFrameRefs.current.forEach(frameId => window.cancelAnimationFrame(frameId));
    supportingAnimationFrameRefs.current = [];

    const element = supportingStatsRef.current;
    if (!element) return undefined;

    const formatStat = (stat: SupportingStat, value: number) => {
      const formatted = stat.noGrouping
        ? String(value)
        : new Intl.NumberFormat('en-US').format(value);
      return `${stat.prefix ?? ''}${formatted}${stat.suffix ?? ''}`;
    };
    const duration = 1800;
    const easeOutCubic = (progress: number) => 1 - Math.pow(1 - progress, 3);

    const startAnimation = () => {
      if (hasAnimatedSupportingStatsRef.current) return;
      hasAnimatedSupportingStatsRef.current = true;
      const startTime = performance.now();
      const tick = (currentTime: number) => {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const easedProgress = easeOutCubic(progress);
        setAnimatedSupportingStats(() => {
          return supportingStats.reduce<Record<string, string>>((accumulator, stat) => {
            if (!stat.target) {
              accumulator[stat.id] = stat.value;
              return accumulator;
            }
            accumulator[stat.id] = formatStat(stat, Math.round(stat.target * easedProgress));
            return accumulator;
          }, {});
        });
        if (progress < 1) {
          supportingAnimationFrameRefs.current = [window.requestAnimationFrame(tick)];
        } else {
          setAnimatedSupportingStats(() => {
            return supportingStats.reduce<Record<string, string>>((accumulator, stat) => {
              accumulator[stat.id] = stat.target ? formatStat(stat, stat.target) : stat.value;
              return accumulator;
            }, {});
          });
        }
      };
      supportingAnimationFrameRefs.current = [window.requestAnimationFrame(tick)];
    };

    if (!('IntersectionObserver' in window)) {
      startAnimation();
      return () => {
        supportingAnimationFrameRefs.current.forEach(frameId => window.cancelAnimationFrame(frameId));
        supportingAnimationFrameRefs.current = [];
      };
    }

    const observer = new IntersectionObserver(
      entries => {
        const entry = entries[0];
        if (entry?.isIntersecting) {
          startAnimation();
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    observer.observe(element);

    return () => {
      observer.disconnect();
      supportingAnimationFrameRefs.current.forEach(frameId => window.cancelAnimationFrame(frameId));
      supportingAnimationFrameRefs.current = [];
    };
  }, []);

  return (
    <section
      aria-labelledby="industrial-footprint-title"
      aria-describedby="industrial-footprint-description"
      className="w-full bg-white py-[80px] sm:py-[120px] font-['Poppins',system-ui,sans-serif]"
    >
      <div className="mx-auto max-w-[1372px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 sm:gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left column — Narrative */}
          <div className="flex min-w-0 flex-col items-start gap-6 lg:col-span-6">
            <p className="m-0 inline-flex items-center rounded-full border border-[#28B674]/25 bg-[#28B674]/12 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#023A23]">
              <span>{eyebrow}</span>
            </p>

            <h2
              id="industrial-footprint-title"
              className="m-0 max-w-[620px] text-[clamp(30px,3.8vw,48px)] font-bold leading-[1.1] tracking-[-0.02em] text-[#023A23]"
            >
              Building a Platform for Industrial Growth
            </h2>

            <p
              id="industrial-footprint-description"
              className="m-0 max-w-[580px] text-[16px] font-normal leading-[1.75] text-[#111111]/70 sm:text-[17px]"
            >
              Mpumalanga Nkomazi Special Economic Zone is creating a platform for industrial growth, investment attraction, and sustainable economic development across Mpumalanga and the Southern African region.
            </p>
          </div>

          {/* Right column — Featured 1,600 Hectares Card (Emerald-led CI surface, Forest-green ink) */}
          <aside
            aria-label="Industrial land statistic"
            className="flex min-w-0 flex-col justify-center gap-6 rounded-[24px] border border-[#28B674]/40 bg-[#28B674] p-8 shadow-xl sm:p-10 lg:col-span-6 lg:p-12"
          >
            <div className="flex min-w-0 flex-col gap-2">
              <strong
                ref={statisticRef}
                className="block text-[clamp(56px,8vw,96px)] font-extrabold leading-[0.95] tracking-[-0.04em] text-[#023A23]"
              >
                <span>{animatedHectares}</span>
              </strong>

              <p className="m-0 text-[clamp(24px,3vw,36px)] font-bold leading-[1.1] tracking-[-0.02em] text-[#023A23]">
                <span>Hectares</span>
              </p>
            </div>

            <div className="h-px w-full bg-[#023A23]/20" aria-hidden="true" />

            <div className="flex min-w-0 flex-col gap-2">
              <p className="m-0 text-[18px] font-bold uppercase tracking-[0.12em] text-[#023A23] sm:text-[20px]">
                <span>{label}</span>
              </p>

              <p className="m-0 max-w-[460px] text-[15px] font-medium leading-[1.65] text-[#023A23]/85">
                <span>{description}</span>
              </p>
            </div>
          </aside>
        </div>

        {/* Supporting Stats Row */}
        <div
          ref={supportingStatsRef}
          aria-label="Industrial development supporting statistics"
          className="mt-12 grid grid-cols-2 gap-6 border-t border-[#28B674]/30 pt-10 sm:mt-16 sm:gap-8 sm:pt-12 md:grid-cols-4"
        >
          {supportingStats.map(stat => (
            <article key={stat.id} className="flex min-w-0 flex-col gap-1.5">
              <strong className="block text-[clamp(28px,3.4vw,42px)] font-bold leading-[1.05] tracking-[-0.02em] text-[#023A23]">
                <span>{animatedSupportingStats[stat.id] ?? stat.value}</span>
              </strong>

              <p className="m-0 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#111111]/55 sm:text-[12px]">
                <span>{stat.label}</span>
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
