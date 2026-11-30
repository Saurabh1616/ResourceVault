import React from "react";
import {
  GraduationCap,
  Code2,
  Terminal,
  Laptop,
  Server,
  Palette,
  LayoutTemplate,
  Component,
  GitFork,
  Database,
  Sparkles,
  BookOpen,
  Shapes,
  CheckCircle2,
  Briefcase,
  Award,
  Globe,
  Layers,
} from "lucide-react";

interface CategoryIconProps {
  name?: string | null;
  className?: string;
}

export function CategoryIcon({ name, className = "w-5 h-5" }: CategoryIconProps) {
  switch (name) {
    case "GraduationCap":
      return <GraduationCap className={className} />;
    case "Code2":
      return <Code2 className={className} />;
    case "Terminal":
      return <Terminal className={className} />;
    case "Laptop":
      return <Laptop className={className} />;
    case "Server":
      return <Server className={className} />;
    case "Palette":
      return <Palette className={className} />;
    case "LayoutTemplate":
      return <LayoutTemplate className={className} />;
    case "Figma":
    case "Component":
      return <Component className={className} />;
    case "GitFork":
      return <GitFork className={className} />;
    case "Database":
      return <Database className={className} />;
    case "Sparkles":
      return <Sparkles className={className} />;
    case "BookOpen":
      return <BookOpen className={className} />;
    case "Shapes":
      return <Shapes className={className} />;
    case "CheckCircle2":
      return <CheckCircle2 className={className} />;
    case "Briefcase":
      return <Briefcase className={className} />;
    case "Award":
      return <Award className={className} />;
    default:
      return <Layers className={className} />;
  }
}
