export default function AuroraBackground() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
      <img
        src="https://images.pexels.com/photos/33814734/pexels-photo-33814734.jpeg?auto=compress&cs=tinysrgb&w=1800"
        alt=""
        className="absolute inset-0 h-full w-full object-cover opacity-[0.14] mix-blend-multiply"
      />
      <div className="absolute inset-0 bg-gradient-to-br from-white/45 via-transparent to-[#d9c6a4]/20" />
      <div className="absolute -top-40 -left-40 h-[34rem] w-[34rem] rounded-full bg-white/70 blur-[130px] animate-drift" />
      <div className="absolute top-1/3 -right-48 h-[38rem] w-[38rem] rounded-full bg-electric-400/20 blur-[140px] animate-drift-slow" />
      <div className="absolute bottom-[-10rem] left-1/4 h-[30rem] w-[30rem] rounded-full bg-violet2-500/12 blur-[130px] animate-drift" />
      <div
        className="absolute inset-0 opacity-[0.22]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(104,116,96,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(104,116,96,0.1) 1px, transparent 1px)',
          backgroundSize: '64px 64px',
          maskImage: 'radial-gradient(ellipse 90% 70% at 50% 0%, black 30%, transparent 75%)',
          WebkitMaskImage: 'radial-gradient(ellipse 90% 70% at 50% 0%, black 30%, transparent 75%)',
        }}
      />
    </div>
  );
}
