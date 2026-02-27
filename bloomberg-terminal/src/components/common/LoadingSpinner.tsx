export function LoadingSpinner({ size = 16 }: { size?: number }) {
  return (
    <div className="flex items-center justify-center w-full h-full min-h-[60px]">
      <div
        className="border-2 border-[#333] border-t-[#f90] rounded-full animate-spin"
        style={{ width: size, height: size }}
      />
    </div>
  );
}
