"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { motion } from "framer-motion";
import * as THREE from "three";
import { useReducedMotion } from "@/lib/design/motion";
import {
  FOOTER_AGE,
  FOOTER_COMPANY,
  FOOTER_DESCRIPTION,
  footerCopyright,
} from "@/lib/copy/register";
import { cn } from "@/lib/utils";

interface ShinyTextProps {
  text?: string;
  isShining?: boolean;
  speed?: number;
  className?: string;
  children?: ReactNode;
}

interface DotMatrixProps {
  colors?: number[][];
  opacities?: number[];
  totalSize?: number;
  dotSize?: number;
  shader?: string;
  center?: ("x" | "y")[];
  paused?: boolean;
}

interface ShaderProps {
  source: string;
  uniforms: Uniforms;
  maxFps?: number;
  paused?: boolean;
}

export interface FooterLink {
  label: string;
  href: string;
}

export interface SocialLink {
  href: string;
  icon: ReactNode;
  ariaLabel: string;
}

export interface FooterProps {
  socialLinks?: SocialLink[];
  links?: FooterLink[];
  companyDescription?: string;
  copyright?: {
    companyName?: string;
    year?: number;
    additionalText?: string;
  };
  className?: string;
}

type UniformValue = number | number[] | number[][];

type Uniforms = {
  [key: string]: {
    value: UniformValue;
    type: string;
  };
};

type PreparedUniforms = Record<string, THREE.IUniform>;

/** Catcha purple + white specks on true black — colourful, not a navy/cyan field. */
const CATCHA_ACCENT_RGB: [number, number, number] = [123, 92, 252]; // #7b5cfc

const CATCHA_DOTS: number[][] = [
  CATCHA_ACCENT_RGB,
  [140, 112, 255],
  [255, 255, 255],
];

const CATCHA_DOT_OPACITIES = [
  0.5, 0.55, 0.6, 0.65, 0.7, 0.8, 0.85, 0.9, 0.95, 1,
];

const FROZEN_GRID_TIME = 10;

function GithubIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M12 2C6.477 2 2 6.486 2 12.021c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.009-.866-.014-1.7-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.467-1.11-1.467-.908-.621.069-.608.069-.608 1.003.071 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.56 9.56 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.31.678.921.678 1.856 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.021C22 6.486 17.523 2 12 2Z" />
    </svg>
  );
}

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M7.75 2h8.5A5.75 5.75 0 0 1 22 7.75v8.5A5.75 5.75 0 0 1 16.25 22h-8.5A5.75 5.75 0 0 1 2 16.25v-8.5A5.75 5.75 0 0 1 7.75 2Zm0 1.5A4.25 4.25 0 0 0 3.5 7.75v8.5A4.25 4.25 0 0 0 7.75 20.5h8.5a4.25 4.25 0 0 0 4.25-4.25v-8.5A4.25 4.25 0 0 0 16.25 3.5h-8.5ZM12 7a5 5 0 1 1 0 10 5 5 0 1 1 0-10Zm0 1.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Zm5.75-.88a1.12 1.12 0 1 1 0 2.24 1.12 1.12 0 0 1 0-2.24Z" />
    </svg>
  );
}

function isExternalHref(href: string): boolean {
  return /^(https?:|mailto:|tel:)/.test(href);
}

function prepareUniforms(uniforms: Uniforms, size: { width: number; height: number }): PreparedUniforms {
  const prepared: PreparedUniforms = {};

  for (const uniformName of Object.keys(uniforms)) {
    const uniform = uniforms[uniformName];
    if (!uniform) continue;

    switch (uniform.type) {
      case "uniform1f":
        prepared[uniformName] = { value: uniform.value };
        break;
      case "uniform3f":
        prepared[uniformName] = {
          value: new THREE.Vector3().fromArray(uniform.value as number[]),
        };
        break;
      case "uniform1fv":
        prepared[uniformName] = { value: uniform.value };
        break;
      case "uniform3fv":
        prepared[uniformName] = {
          value: (uniform.value as number[][]).map((v) =>
            new THREE.Vector3().fromArray(v),
          ),
        };
        break;
      case "uniform2f":
        prepared[uniformName] = {
          value: new THREE.Vector2().fromArray(uniform.value as number[]),
        };
        break;
      default:
        break;
    }
  }

  prepared.u_time = { value: 0 };
  prepared.u_resolution = {
    value: new THREE.Vector2(size.width * 2, size.height * 2),
  };
  return prepared;
}

const DotMatrix: React.FC<DotMatrixProps> = ({
  colors = CATCHA_DOTS,
  opacities = CATCHA_DOT_OPACITIES,
  totalSize = 4,
  dotSize = 2,
  shader = "",
  center = ["x", "y"],
  paused = false,
}) => {
  const uniforms = useMemo(() => {
    const fallback = colors[0] ?? CATCHA_DOTS[0]!;
    let colorsArray = [fallback, fallback, fallback, fallback, fallback, fallback];
    if (colors.length === 2) {
      const a = colors[0] ?? fallback;
      const b = colors[1] ?? fallback;
      colorsArray = [a, a, a, b, b, b];
    } else if (colors.length === 3) {
      const a = colors[0] ?? fallback;
      const b = colors[1] ?? fallback;
      const c = colors[2] ?? fallback;
      colorsArray = [a, a, b, b, c, c];
    }

    return {
      u_colors: {
        value: colorsArray.map((color) => [
          color[0]! / 255,
          color[1]! / 255,
          color[2]! / 255,
        ]),
        type: "uniform3fv",
      },
      u_opacities: {
        value: opacities,
        type: "uniform1fv",
      },
      u_total_size: {
        value: totalSize,
        type: "uniform1f",
      },
      u_dot_size: {
        value: dotSize,
        type: "uniform1f",
      },
    } satisfies Uniforms;
  }, [colors, opacities, totalSize, dotSize]);

  return (
    <Shader
      source={`
        precision mediump float;
        in vec2 fragCoord;

        uniform float u_time;
        uniform float u_opacities[10];
        uniform vec3 u_colors[6];
        uniform float u_total_size;
        uniform float u_dot_size;
        uniform vec2 u_resolution;
        out vec4 fragColor;
        float PHI = 1.61803398874989484820459;
        float random(vec2 xy) {
            return fract(tan(distance(xy * PHI, xy) * 0.5) * xy.x);
        }
        float map(float value, float min1, float max1, float min2, float max2) {
            return min2 + (value - min1) * (max2 - min1) / (max1 - min1);
        }
        void main() {
            vec2 st = fragCoord.xy;
            ${
              center.includes("x")
                ? "st.x -= abs(floor((mod(u_resolution.x, u_total_size) - u_dot_size) * 0.5));"
                : ""
            }
            ${
              center.includes("y")
                ? "st.y -= abs(floor((mod(u_resolution.y, u_total_size) - u_dot_size) * 0.5));"
                : ""
            }
      float opacity = step(0.0, st.x);
      opacity *= step(0.0, st.y);

      vec2 st2 = vec2(int(st.x / u_total_size), int(st.y / u_total_size));

      float frequency = 1.8;
      float show_offset = random(st2);
      float rand = random(st2 * floor((u_time / frequency) + show_offset + frequency) + 1.0);
      opacity *= u_opacities[int(rand * 10.0)];
      opacity *= 1.0 - step(u_dot_size / u_total_size, fract(st.x / u_total_size));
      opacity *= 1.0 - step(u_dot_size / u_total_size, fract(st.y / u_total_size));

      vec3 color = u_colors[int(show_offset * 6.0)];

      ${shader}

      fragColor = vec4(color, opacity);
      fragColor.rgb *= fragColor.a;
        }`}
      uniforms={uniforms}
      maxFps={60}
      paused={paused}
    />
  );
};

const ShinyText = ({
  text,
  children,
  isShining = false,
  speed = 1,
  className = "",
}: ShinyTextProps) => {
  const reduced = useReducedMotion();
  const content = children || text;
  const shine = isShining && !reduced;

  return (
    <div
      className={cn(
        "inline-block bg-clip-text text-inherit transition-opacity",
        className,
      )}
      style={{
        backgroundImage:
          "linear-gradient(120deg, rgba(255, 255, 255, 0) 40%, rgba(255, 255, 255, 0.8) 50%, rgba(255, 255, 255, 0) 60%)",
        backgroundSize: "200% 100%",
        WebkitBackgroundClip: "text",
        backgroundPosition: shine ? "-100%" : "110%",
        transition: shine ? `background-position ${speed}s linear` : "none",
      }}
    >
      {content}
    </div>
  );
};

const DecryptText = ({
  text,
  className,
  isDecrypting = false,
  duration = 0.1,
}: {
  text: string;
  className?: string;
  isDecrypting?: boolean;
  duration?: number;
}) => {
  const reduced = useReducedMotion();
  const [displayText, setDisplayText] = useState(text);
  const characters =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+[]{}|;:,.<>?/";

  useEffect(() => {
    if (!isDecrypting || reduced) {
      setDisplayText(text);
      return;
    }

    let interval: ReturnType<typeof setInterval> | undefined;
    let iteration = 0;

    interval = setInterval(() => {
      setDisplayText((prev) =>
        prev
          .split("")
          .map((char, index) => {
            if (char === " ") return " ";
            if (index < iteration) return text[index] ?? char;
            return characters[Math.floor(Math.random() * characters.length)] ?? char;
          })
          .join(""),
      );

      iteration += 1 / 3;

      if (iteration >= text.length) {
        if (interval) clearInterval(interval);
        setDisplayText(text);
      }
    }, (duration * 1000) / Math.max(text.length, 1));

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isDecrypting, text, duration, reduced]);

  return <span className={className}>{displayText}</span>;
};

function LinkOrAnchor({
  href,
  className,
  children,
  ariaLabel,
}: {
  href: string;
  className?: string;
  children: ReactNode;
  ariaLabel?: string;
}) {
  if (isExternalHref(href)) {
    return (
      <a
        href={href}
        aria-label={ariaLabel}
        className={className}
        rel="noreferrer noopener"
      >
        {children}
      </a>
    );
  }
  return (
    <Link href={href} aria-label={ariaLabel} className={className}>
      {children}
    </Link>
  );
}

const AnimatedLink = ({
  href,
  children,
  className,
}: {
  href: string;
  children: ReactNode;
  className?: string;
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const textContent = typeof children === "string" ? children : "";
  const reduced = useReducedMotion();

  return (
    <motion.div
      className="relative overflow-hidden"
      whileHover={reduced ? undefined : "hover"}
      initial="initial"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <motion.div
        className="absolute inset-0 z-0 bg-white/10"
        variants={{
          initial: { x: "-100%" },
          hover: { x: 0 },
        }}
        transition={{ duration: reduced ? 0 : 0.3 }}
      />
      <LinkOrAnchor href={href} className={cn("relative z-10 h-full", className)}>
        {typeof children === "string" ? (
          <ShinyText isShining={isHovered} speed={1}>
            <DecryptText text={textContent} isDecrypting={isHovered} />
          </ShinyText>
        ) : (
          children
        )}
      </LinkOrAnchor>
    </motion.div>
  );
};

const AnimatedIconLink = ({
  href,
  icon,
  ariaLabel,
  className,
}: {
  href: string;
  icon: ReactNode;
  ariaLabel: string;
  className?: string;
}) => {
  const reduced = useReducedMotion();

  return (
    <motion.div
      className={cn("relative overflow-hidden", className)}
      whileHover={reduced ? undefined : "hover"}
      initial="initial"
    >
      <motion.div
        className="absolute inset-0 z-0 bg-white/10"
        variants={{
          initial: { x: "-100%" },
          hover: { x: 0 },
        }}
        transition={{ duration: reduced ? 0 : 0.3 }}
      />
      <LinkOrAnchor
        href={href}
        ariaLabel={ariaLabel}
        className="relative z-10 text-white transition-colors hover:text-white/70"
      >
        {icon}
      </LinkOrAnchor>
    </motion.div>
  );
};

const CanvasRevealEffect = ({
  animationSpeed = 0.4,
  opacities = CATCHA_DOT_OPACITIES,
  colors = CATCHA_DOTS,
  containerClassName,
  dotSize,
  totalSize,
  showGradient = true,
}: {
  animationSpeed?: number;
  opacities?: number[];
  colors?: number[][];
  containerClassName?: string;
  dotSize?: number;
  totalSize?: number;
  showGradient?: boolean;
}) => {
  const reduced = useReducedMotion();
  const [mousePosition, setMousePosition] = useState<[number, number]>([0, 0]);
  const [lastMousePosition, setLastMousePosition] = useState<[number, number]>([
    0, 0,
  ]);
  const [isHovering, setIsHovering] = useState(false);
  const [hoverIntensity, setHoverIntensity] = useState(0);
  const hoverIntensityRef = useRef(0);

  useEffect(() => {
    if (reduced) {
      hoverIntensityRef.current = 0;
      setHoverIntensity(0);
      return;
    }

    const start = hoverIntensityRef.current;
    const target = isHovering ? 1 : 0;
    const duration = 0.5;
    const startTime = performance.now();
    let raf = 0;

    const updateFrame = (now: number) => {
      const progress = Math.min((now - startTime) / 1000 / duration, 1);
      const next = start + (target - start) * progress;
      hoverIntensityRef.current = next;
      setHoverIntensity(next);
      if (progress < 1) raf = requestAnimationFrame(updateFrame);
    };

    raf = requestAnimationFrame(updateFrame);
    return () => cancelAnimationFrame(raf);
  }, [isHovering, reduced]);

  const handleMouseMove = useCallback(
    (e: MouseEvent<HTMLDivElement>) => {
      const rect = e.currentTarget.getBoundingClientRect();
      const x = (e.clientX - rect.left) / Math.max(rect.width, 1);
      const y = (e.clientY - rect.top) / Math.max(rect.height, 1);
      setMousePosition([x, y]);
      if (!isHovering) setLastMousePosition([x, y]);
    },
    [isHovering],
  );

  const hoverIntensityValue = reduced ? "0.0000" : hoverIntensity.toFixed(4);
  const currentMousePosition = isHovering ? mousePosition : lastMousePosition;

  return (
    <div
      className={cn("relative h-full w-full bg-black", containerClassName)}
      onMouseMove={reduced ? undefined : handleMouseMove}
      onMouseEnter={reduced ? undefined : () => setIsHovering(true)}
      onMouseLeave={
        reduced
          ? undefined
          : () => {
              setLastMousePosition(mousePosition);
              setIsHovering(false);
            }
      }
    >
      <div className="h-full w-full">
        <DotMatrix
          colors={colors}
          dotSize={dotSize ?? 2}
          totalSize={totalSize ?? 8}
          opacities={opacities}
          paused={Boolean(reduced)}
          shader={`
              float animation_speed_factor = ${animationSpeed.toFixed(1)};
              float intro_offset = distance(u_resolution / 2.0 / u_total_size, st2) * 0.01 + (random(st2) * 0.15);
              opacity *= step(intro_offset, u_time * animation_speed_factor);
              opacity *= clamp((1.0 - step(intro_offset + 0.1, u_time * animation_speed_factor)) * 1.25, 1.0, 1.25);

              float hoverFactor = ${hoverIntensityValue};

              vec2 mousePos = vec2(${currentMousePosition[0].toFixed(4)}, ${currentMousePosition[1].toFixed(4)}) * u_resolution / u_total_size;
              float distToMouse = distance(st2, mousePos);

              float hoverRadius = 150.0;
              if (distToMouse < hoverRadius) {
                float colorFactor = smoothstep(hoverRadius, 0.0, distToMouse) * hoverFactor;

                vec3 hoverColor = vec3(0.482, 0.361, 0.988);

                color = mix(color, hoverColor, colorFactor * 0.75);
                opacity = mix(opacity, min(opacity * 1.2, 1.0), colorFactor * 0.55);
              }
            `}
          center={["x", "y"]}
        />
      </div>
      {showGradient && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-black/70 to-transparent" />
      )}
    </div>
  );
};

function ShaderMaterial({
  source,
  uniforms,
  maxFps = 60,
  paused = false,
}: {
  source: string;
  maxFps?: number;
  uniforms: Uniforms;
  paused?: boolean;
}) {
  const { size } = useThree();
  const meshRef = useRef<THREE.Mesh>(null);
  const lastFrameTime = useRef(0);

  useFrame(({ clock }) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const material = mesh.material;
    if (!(material instanceof THREE.ShaderMaterial)) return;
    const timeUniform = material.uniforms.u_time;
    if (!timeUniform) return;

    if (paused) {
      timeUniform.value = FROZEN_GRID_TIME;
      return;
    }

    const timestamp = clock.getElapsedTime();
    if (timestamp - lastFrameTime.current < 1 / maxFps) return;
    lastFrameTime.current = timestamp;
    timeUniform.value = timestamp;
  });

  const material = useMemo(() => {
    const prepared = prepareUniforms(uniforms, size);
    prepared.u_time = { value: paused ? FROZEN_GRID_TIME : 0 };
    return new THREE.ShaderMaterial({
      vertexShader: `
      precision mediump float;
      in vec2 coordinates;
      uniform vec2 u_resolution;
      out vec2 fragCoord;
      void main(){
        float x = position.x;
        float y = position.y;
        gl_Position = vec4(x, y, 0.0, 1.0);
        fragCoord = (position.xy + vec2(1.0)) * 0.5 * u_resolution;
        fragCoord.y = u_resolution.y - fragCoord.y;
      }
      `,
      fragmentShader: source,
      uniforms: prepared,
      glslVersion: THREE.GLSL3,
      blending: THREE.CustomBlending,
      blendSrc: THREE.SrcAlphaFactor,
      blendDst: THREE.OneFactor,
      transparent: true,
      depthTest: false,
      depthWrite: false,
    });
  }, [size.width, size.height, source, uniforms, paused]);

  useEffect(() => {
    return () => {
      material.dispose();
    };
  }, [material]);

  return (
    <mesh ref={meshRef}>
      <planeGeometry args={[2, 2]} />
      <primitive object={material} attach="material" />
    </mesh>
  );
}

function canCreateWebGL(): boolean {
  if (typeof document === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

const Shader: React.FC<ShaderProps> = ({
  source,
  uniforms,
  maxFps = 60,
  paused = false,
}) => {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    setReady(canCreateWebGL());
  }, []);

  if (!ready) return null;

  return (
    <div className="absolute inset-0 h-full w-full">
      <Canvas
        className="absolute inset-0 h-full w-full"
        frameloop={paused ? "demand" : "always"}
        dpr={[1, 1.5]}
        gl={{
          antialias: false,
          alpha: true,
          premultipliedAlpha: true,
          powerPreference: "low-power",
        }}
        onCreated={(state) => {
          state.gl.setClearColor(0x000000, 0);
          if (paused) state.invalidate();
        }}
      >
        <ShaderMaterial
          source={source}
          uniforms={uniforms}
          maxFps={maxFps}
          paused={paused}
        />
      </Canvas>
    </div>
  );
};

export function Footer({
  socialLinks = [
    {
      href: "https://github.com",
      icon: <GithubIcon className="h-6 w-6" />,
      ariaLabel: "GitHub",
    },
    {
      href: "https://instagram.com",
      icon: <InstagramIcon className="h-6 w-6" />,
      ariaLabel: "Instagram",
    },
  ],
  links = [
    { label: "Marketplace", href: "/marketplace" },
    { label: "Machines", href: "/machines" },
    { label: "Market Trends", href: "/prices" },
    { label: "My Collection", href: "/collection" },
    { label: "How it works", href: "/how-it-works" },
  ],
  companyDescription = FOOTER_DESCRIPTION,
  copyright = {
    companyName: FOOTER_COMPANY,
    year: new Date().getFullYear(),
    additionalText: FOOTER_AGE,
  },
  className,
}: FooterProps) {
  return (
    <footer
      className={cn("relative w-full bg-black text-white", className)}
    >
      <div className="w-full py-8 min-[1250px]:py-16">
        <div className="grid grid-cols-1 border-t border-b border-white/20 min-[1250px]:grid-cols-12 min-[1250px]:grid-rows-2">
          <div className="flex border-b border-white/20 min-[1250px]:hidden">
            {socialLinks.slice(0, 2).map((link, i) => (
              <AnimatedIconLink
                key={link.ariaLabel}
                href={link.href}
                icon={link.icon}
                ariaLabel={link.ariaLabel}
                className={cn(
                  "flex flex-1 items-center justify-center py-6",
                  i < socialLinks.slice(0, 2).length - 1
                    ? "border-r border-white/20"
                    : "",
                )}
              />
            ))}
          </div>

          {socialLinks.slice(0, 2).map((link) => (
            <AnimatedIconLink
              key={`desk-${link.ariaLabel}`}
              href={link.href}
              icon={link.icon}
              ariaLabel={link.ariaLabel}
              className="hidden items-center justify-center border-r border-b border-white/20 py-8 min-[1250px]:col-span-1 min-[1250px]:row-span-1 min-[1250px]:flex"
            />
          ))}

          <div className="relative h-44 min-h-44 overflow-hidden bg-black border-b border-white/20 min-[1250px]:col-span-8 min-[1250px]:row-span-1 min-[1250px]:h-44 min-[1250px]:border-r">
            <CanvasRevealEffect
              animationSpeed={5}
              showGradient={false}
              containerClassName="bg-black absolute inset-0 pointer-events-none min-[1250px]:pointer-events-auto"
              colors={CATCHA_DOTS}
              opacities={CATCHA_DOT_OPACITIES}
              totalSize={8}
              dotSize={2}
            />
            <Link
              href="/"
              className="pointer-events-auto absolute inset-0 z-10 flex items-center justify-center"
            >
              <span className="footer-wordmark-cutout relative inline-block h-20 max-h-[58%] max-w-[80%] min-[1250px]:h-24">
                {/* Sizer: white PNG is luminance-masked onto #000 so glyphs cut out the grid. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/catcha_alt.png"
                  alt="Catcha"
                  className="h-full w-auto object-contain opacity-0"
                />
                <span aria-hidden className="footer-wordmark-cutout__fill" />
              </span>
            </Link>
          </div>

          <div className="grid grid-cols-2 border-b border-white/20 min-[1250px]:hidden">
            {links.slice(0, 4).map((link, i) => (
              <AnimatedLink
                key={link.label}
                href={link.href}
                className={cn(
                  "flex w-full items-center justify-center py-6 text-sm text-white transition-colors hover:text-white/70",
                  i % 2 === 0 ? "border-r border-white/20" : "",
                  i < 2 ? "border-b border-white/20" : "",
                )}
              >
                {link.label}
              </AnimatedLink>
            ))}
          </div>

          {links.slice(0, 2).map((link, i) => (
            <AnimatedLink
              key={`desk-top-${link.label}`}
              href={link.href}
              className={cn(
                "hidden w-full items-center justify-center border-b border-white/20 py-8 text-sm text-white transition-colors hover:text-white/70 min-[1250px]:col-span-1 min-[1250px]:row-span-1 min-[1250px]:flex",
                i === 0 ? "border-r border-white/20" : "",
              )}
            >
              {link.label}
            </AnimatedLink>
          ))}

          <div className="border-b border-white/20 px-4 py-6 text-xs leading-relaxed text-white/70 min-[1250px]:col-span-9 min-[1250px]:row-span-1 min-[1250px]:border-r min-[1250px]:border-b-0 min-[1250px]:py-8">
            <p>{companyDescription}</p>
            <p className="mt-3">
              {footerCopyright(copyright.year)}
              {copyright.additionalText ? `  ${copyright.additionalText}` : ""}
            </p>
          </div>

          {links.slice(2, 5).map((link, i) => (
            <AnimatedLink
              key={`desk-bottom-${link.label}`}
              href={link.href}
              className={cn(
                "hidden w-full items-center justify-center py-8 text-sm text-white transition-colors hover:text-white/70 min-[1250px]:col-span-1 min-[1250px]:row-span-1 min-[1250px]:flex",
                i < 2 ? "border-r border-white/20" : "",
              )}
            >
              {link.label}
            </AnimatedLink>
          ))}
        </div>
      </div>
    </footer>
  );
}
