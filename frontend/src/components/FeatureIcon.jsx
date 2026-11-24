import {
  BookOpen,
  Building2,
  Cpu,
  Database,
  EyeOff,
  FileCheck2,
  FlaskConical,
  GitMerge,
  GraduationCap,
  Layers,
  Lock,
  Microscope,
  OctagonAlert,
  PlugZap,
  Scale,
  ShieldCheck,
  SlidersVertical,
  TrendingUp,
  Unlink,
  Users,
} from "lucide-react";

const FeatureIcon = ({ name, size = 18, className }) => {
  switch (name) {
    case "cpu":
      return <Cpu size={size} className={className} />;
    case "database":
      return <Database size={size} className={className} />;
    case "flask":
      return <FlaskConical size={size} className={className} />;
    case "shield":
    case "shieldCheck":
      return <ShieldCheck size={size} className={className} />;
    case "plug":
      return <PlugZap size={size} className={className} />;
    case "sliders":
      return <SlidersVertical size={size} className={className} />;
    case "lock":
      return <Lock size={size} className={className} />;
    case "layers":
      return <Layers size={size} className={className} />;
    case "gitMerge":
      return <GitMerge size={size} className={className} />;
    case "fileCheck":
      return <FileCheck2 size={size} className={className} />;
    case "microscope":
      return <Microscope size={size} className={className} />;
    case "users":
      return <Users size={size} className={className} />;
    case "trendingUp":
      return <TrendingUp size={size} className={className} />;
    case "building":
      return <Building2 size={size} className={className} />;
    case "scale":
      return <Scale size={size} className={className} />;
    case "graduationCap":
      return <GraduationCap size={size} className={className} />;
    case "unlink":
      return <Unlink size={size} className={className} />;
    case "eyeOff":
      return <EyeOff size={size} className={className} />;
    case "bookOpen":
      return <BookOpen size={size} className={className} />;
    default:
      return <OctagonAlert size={size} className={className} />;
  }
};

export { FeatureIcon };
