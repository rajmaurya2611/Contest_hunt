// A quiet device frame for real ContestHunt app screenshots.
// Screenshots are 918x2048 originals exported to 720x1606 WebP in
// public/app-screens/. The frame never stretches them: the image keeps its
// intrinsic ratio (aspect-[720/1606]) and object-cover only applies when a
// caller deliberately crops via `crop`.

type PhoneFrameProps = {
  src: string;
  alt: string;
  className?: string;
  /** Lazy-load everything except the first visible device. */
  eager?: boolean;
};

export const SCREEN_WIDTH = 720;
export const SCREEN_HEIGHT = 1606;

export default function PhoneFrame({ src, alt, className = "", eager = false }: PhoneFrameProps) {
  return (
    <div
      className={`rounded-[2.4rem] bg-[#0b0910] p-[7px] ring-1 ring-white/[0.09] shadow-[0_40px_80px_-30px_rgba(0,0,0,0.9)] ${className}`}
    >
      <img
        src={src}
        alt={alt}
        width={SCREEN_WIDTH}
        height={SCREEN_HEIGHT}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        className="block aspect-[720/1606] h-auto w-full rounded-[2rem] bg-black"
      />
    </div>
  );
}
