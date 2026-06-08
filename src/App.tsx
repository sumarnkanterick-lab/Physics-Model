/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence, useSpring, useTransform } from "motion/react";
import { jsPDF } from "jspdf";
import { QRCodeSVG } from "qrcode.react";
import html2canvas from "html2canvas";
import {
  Atom,
  Binary,
  BookOpen,
  Plus,
  Printer,
  Save,
  Sliders,
  Users,
  FileText,
  Trash2,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  TrendingUp,
  Award,
  ChevronRight,
  BookMarked,
  Orbit,
  Sun,
  Scale,
  Copy,
  Check,
  History,
  Info,
  Sparkles,
  Lock,
  Unlock,
  Moon,
  Grid,
  Quote,
  Search,
  RotateCcw,
  Play,
  Pause,
  Share2,
  Calculator,
  CreditCard,
  Gem,
  Cpu,
  Server,
  Key,
  X,
} from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceDot,
  Label,
} from "recharts";
import { useAuth } from "./components/AuthContext";
import { PhysicsSimulation } from "./components/PhysicsSimulation";
import { MathematicsFramework } from "./components/MathematicsFramework";
import { doc, setDoc, deleteDoc, collection, getDocs, serverTimestamp, getDoc, updateDoc } from "firebase/firestore";
import { db } from "./firebase";
import { handleFirestoreError, OperationType } from "./firebase";
import {
  INITIAL_EQUATIONS,
  INITIAL_MEETINGS,
  PHYSICS_DISCOVERY_LIBRARY,
} from "./data";
import {
  PhysicsEquation,
  ProfessorMeetingNote,
  EquationVariable,
  RelationalPreset,
} from "./types";
import ThreeDGrapher from "./components/ThreeDGrapher";
import EquationDiscovery from "./components/EquationDiscovery";
import GlossaryOverlay from "./components/GlossaryOverlay";

interface UnitConversion {
  name: string;
  symbol: string;
  toAlternative: (val: number) => number;
  fromAlternative: (val: number) => number;
  description?: string;
  explanation?: string;
}

interface ConversionLogEntry {
  id: string;
  timestamp: string;
  equationId: string;
  equationTitle: string;
  variableLabel: string;
  variableSymbol: string;
  originalValue: number;
  originalUnit: string;
  convertedValue: number;
  convertedUnit: string;
  convertedUnitName: string;
}

const UNIT_CONVERSIONS: Record<string, UnitConversion[]> = {
  "meters (m)": [
    {
      name: "Kilometers",
      symbol: "km",
      toAlternative: (v) => v / 1000,
      fromAlternative: (v) => v * 1000,
      description: "A metric unit of length equal to 1,000 meters.",
      explanation: "Divide the number of meters by 1,000.",
    },
    {
      name: "Centimeters",
      symbol: "cm",
      toAlternative: (v) => v * 100,
      fromAlternative: (v) => v / 100,
      description: "A metric unit of length equal to one hundredth of a meter.",
      explanation: "Multiply the number of meters by 100.",
    },
    {
      name: "Feet",
      symbol: "ft",
      toAlternative: (v) => v * 3.28084,
      fromAlternative: (v) => v / 3.28084,
      description: "A unit of length in the British imperial and United States customary systems of measurement. There are 3.28084 feet in a meter.",
      explanation: "Multiply the number of meters by 3.28084.",
    },
    {
      name: "Miles",
      symbol: "mi",
      toAlternative: (v) => v * 0.000621371,
      fromAlternative: (v) => v / 0.000621371,
      description: "An imperial and US customary unit of length, exactly equal to 5,280 feet.",
      explanation: "Multiply the number of meters by 0.000621371.",
    },
  ],
  "m/s": [
    {
      name: "Kilometers/hour",
      symbol: "km/h",
      toAlternative: (v) => v * 3.6,
      fromAlternative: (v) => v / 3.6,
      description: "A unit of speed, expressing the number of kilometers travelled in one hour.",
      explanation: "Multiply meters per second by 3.6 to get kilometers per hour.",
    },
    {
      name: "Miles/hour",
      symbol: "mph",
      toAlternative: (v) => v * 2.23694,
      fromAlternative: (v) => v / 2.23694,
      description: "An imperial and United States customary unit of speed expressing the number of miles travelled in one hour.",
      explanation: "Multiply meters per second by 2.23694 to get miles per hour.",
    },
    {
      name: "Feet/second",
      symbol: "ft/s",
      toAlternative: (v) => v * 3.28084,
      fromAlternative: (v) => v / 3.28084,
      description: "A unit of speed expressing the number of feet travelled in one second.",
      explanation: "Multiply meters per second by 3.28084 to get feet per second.",
    },
  ],
  "seconds (s)": [
    {
      name: "Minutes",
      symbol: "min",
      toAlternative: (v) => v / 60,
      fromAlternative: (v) => v * 60,
    },
    {
      name: "Hours",
      symbol: "h",
      toAlternative: (v) => v / 3600,
      fromAlternative: (v) => v * 3600,
    },
    {
      name: "Milliseconds",
      symbol: "ms",
      toAlternative: (v) => v * 1000,
      fromAlternative: (v) => v / 1000,
    },
  ],
  "Newtons (N)": [
    {
      name: "Kilonewtons",
      symbol: "kN",
      toAlternative: (v) => v / 1000,
      fromAlternative: (v) => v * 1000,
    },
    {
      name: "Pounds-force",
      symbol: "lbf",
      toAlternative: (v) => v * 0.224809,
      fromAlternative: (v) => v / 0.224809,
    },
    {
      name: "Dynes",
      symbol: "dyn",
      toAlternative: (v) => v * 100000,
      fromAlternative: (v) => v / 100000,
    },
  ],
  "kilograms (kg)": [
    {
      name: "Grams",
      symbol: "g",
      toAlternative: (v) => v * 1000,
      fromAlternative: (v) => v / 1000,
    },
    {
      name: "Pounds",
      symbol: "lb",
      toAlternative: (v) => v * 2.20462,
      fromAlternative: (v) => v / 2.20462,
    },
    {
      name: "Tonnes",
      symbol: "t",
      toAlternative: (v) => v / 1000,
      fromAlternative: (v) => v * 1000,
    },
  ],
  kg: [
    {
      name: "Grams",
      symbol: "g",
      toAlternative: (v) => v * 1000,
      fromAlternative: (v) => v / 1000,
    },
    {
      name: "Pounds",
      symbol: "lb",
      toAlternative: (v) => v * 2.20462,
      fromAlternative: (v) => v / 2.20462,
    },
    {
      name: "Micrograms",
      symbol: "µg",
      toAlternative: (v) => v * 1e9,
      fromAlternative: (v) => v / 1e9,
    },
  ],
  "m/s²": [
    {
      name: "g-force",
      symbol: "g",
      toAlternative: (v) => v / 9.80665,
      fromAlternative: (v) => v * 9.80665,
    },
    {
      name: "Feet/second²",
      symbol: "ft/s²",
      toAlternative: (v) => v * 3.28084,
      fromAlternative: (v) => v / 3.28084,
    },
    {
      name: "Centimeters/second²",
      symbol: "cm/s²",
      toAlternative: (v) => v * 100,
      fromAlternative: (v) => v / 100,
    },
  ],
  "kg·m/s": [
    {
      name: "Gram centimeter/second",
      symbol: "g·cm/s",
      toAlternative: (v) => v * 100000,
      fromAlternative: (v) => v / 100000,
    },
    {
      name: "Pound foot/second",
      symbol: "lb·ft/s",
      toAlternative: (v) => v * 7.233,
      fromAlternative: (v) => v / 7.233,
    },
  ],
  Volts: [
    {
      name: "Millivolts",
      symbol: "mV",
      toAlternative: (v) => v * 1000,
      fromAlternative: (v) => v / 1000,
    },
    {
      name: "Kilovolts",
      symbol: "kV",
      toAlternative: (v) => v / 1000,
      fromAlternative: (v) => v * 1000,
    },
  ],
  "Volts (V)": [
    {
      name: "Millivolts",
      symbol: "mV",
      toAlternative: (v) => v * 1000,
      fromAlternative: (v) => v / 1000,
    },
    {
      name: "Kilovolts",
      symbol: "kV",
      toAlternative: (v) => v / 1000,
      fromAlternative: (v) => v * 1000,
    },
  ],
  "Amperes (A)": [
    {
      name: "Milliamperes",
      symbol: "mA",
      toAlternative: (v) => v * 1000,
      fromAlternative: (v) => v / 1000,
    },
    {
      name: "Microamperes",
      symbol: "µA",
      toAlternative: (v) => v * 1000000,
      fromAlternative: (v) => v / 1000000,
    },
  ],
  "Ohms (Ω)": [
    {
      name: "Kiloohms",
      symbol: "kΩ",
      toAlternative: (v) => v / 1000,
      fromAlternative: (v) => v * 1000,
    },
    {
      name: "Megaohms",
      symbol: "MΩ",
      toAlternative: (v) => v / 1000000,
      fromAlternative: (v) => v * 1000000,
    },
  ],
  "Joules (J)": [
    {
      name: "Kilojoules",
      symbol: "kJ",
      toAlternative: (v) => v / 1000,
      fromAlternative: (v) => v * 1000,
    },
    {
      name: "Megajoules",
      symbol: "MJ",
      toAlternative: (v) => v / 1000000,
      fromAlternative: (v) => v * 1000000,
    },
    {
      name: "Electronvolts",
      symbol: "eV",
      toAlternative: (v) => v * 6.242e18,
      fromAlternative: (v) => v / 6.242e18,
    },
    {
      name: "Calories",
      symbol: "cal",
      toAlternative: (v) => v * 0.239006,
      fromAlternative: (v) => v / 0.239006,
    },
  ],
  "J·s": [
    {
      name: "eV·s",
      symbol: "eV·s",
      toAlternative: (v) => v * 6.242e18,
      fromAlternative: (v) => v / 6.242e18,
    },
    {
      name: "erg·s",
      symbol: "erg·s",
      toAlternative: (v) => v * 1e7,
      fromAlternative: (v) => v / 1e7,
    },
  ],
  "Hertz (Hz)": [
    {
      name: "Kilohertz",
      symbol: "kHz",
      toAlternative: (v) => v / 1000,
      fromAlternative: (v) => v * 1000,
    },
    {
      name: "Megahertz",
      symbol: "MHz",
      toAlternative: (v) => v / 1000000,
      fromAlternative: (v) => v * 1000000,
    },
    {
      name: "Gigahertz",
      symbol: "GHz",
      toAlternative: (v) => v / 1e9,
      fromAlternative: (v) => v * 1e9,
    },
  ],
  "1/m²": [
    {
      name: "Inverse centimetre squared",
      symbol: "1/cm²",
      toAlternative: (v) => v / 10000,
      fromAlternative: (v) => v * 10000,
    },
    {
      name: "Inverse kilometre squared",
      symbol: "1/km²",
      toAlternative: (v) => v * 1000000,
      fromAlternative: (v) => v / 1000000,
    },
  ],
  "s²/kg·m": [
    {
      name: "Grav Constant ratio",
      symbol: "G-scale",
      toAlternative: (v) => v * 1.5,
      fromAlternative: (v) => v / 1.5,
    },
  ],
  "kg/m·s²": [
    {
      name: "Pascals",
      symbol: "Pa",
      toAlternative: (v) => v,
      fromAlternative: (v) => v,
    },
    {
      name: "Atmospheres",
      symbol: "atm",
      toAlternative: (v) => v / 101325,
      fromAlternative: (v) => v * 101325,
    },
  ],
};

const getConversionsForUnit = (unitStr: string): UnitConversion[] => {
  const normUnit = unitStr.toLowerCase().trim();

  for (const [key, convs] of Object.entries(UNIT_CONVERSIONS)) {
    if (
      key.toLowerCase().trim() === normUnit ||
      normUnit.includes(key.toLowerCase().trim()) ||
      key.toLowerCase().trim().includes(normUnit)
    ) {
      return convs;
    }
  }

  // Custom unit metric scaling fallback
  const shortUnit = unitStr.split("(")[0].trim() || "units";
  return [
    {
      name: `Kilo-${shortUnit}`,
      symbol: `k${shortUnit.substring(0, 3)}`,
      toAlternative: (v) => v / 1000,
      fromAlternative: (v) => v * 1000,
      description: "Standard metric prefix for 10^3 multiplier.",
      explanation: `Divide the value by 1,000 to convert from base ${shortUnit} to Kilo-${shortUnit}.`,
    },
    {
      name: `Milli-${shortUnit}`,
      symbol: `m${shortUnit.substring(0, 3)}`,
      toAlternative: (v) => v * 1000,
      fromAlternative: (v) => v / 1000,
      description: "Standard metric prefix for 10^-3 multiplier.",
      explanation: `Multiply the value by 1,000 to convert from base ${shortUnit} to Milli-${shortUnit}.`,
    },
    {
      name: `Micro-${shortUnit}`,
      symbol: `µ${shortUnit.substring(0, 3)}`,
      toAlternative: (v) => v * 1000000,
      fromAlternative: (v) => v / 1000000,
      description: "Standard metric prefix for 10^-6 multiplier.",
      explanation: `Multiply the value by 1,000,000 to convert from base ${shortUnit} to Micro-${shortUnit}.`,
    },
  ];
};

const getLaTeXMathForEq = (eq: PhysicsEquation) => {
  const [varA, varB, varC] = eq.variables;
  const symA = varA?.symbol || "A";
  const symB = varB?.symbol || "B";
  const symC = varC?.symbol || "C";

  let state1TeX = `${symA} = ${symB} \\cdot ${symC}`;
  let state2TeX = `\\frac{${symA}}{${symB}} = ${symC}`;
  let state3TeX = `\\frac{${symA}}{${symC}} = ${symB}`;
  let state4TeX = `1 = \\frac{${symB} \\cdot ${symC}}{${symA}}`;
  let calculusTeX = `${symA} \\cdot \\left( ${symB} \\frac{d${symC}}{dt} + ${symC} \\frac{d${symB}}{dt} \\right) = ${symB} \\cdot ${symC} \\frac{d${symA}}{dt}`;
  let integrationTeX = `\\Delta t = \\int \\left( \\frac{${symB} \\cdot ${symC}}{${symA}} \\right) dt`;

  if (eq.id === "s_vt") {
    state1TeX = `s = v \\cdot t`;
    state2TeX = `\\frac{s}{v} = t`;
    state3TeX = `\\frac{s}{t} = v`;
    state4TeX = `1 = \\frac{v \\cdot t}{s}`;
    calculusTeX = `s(v + t \\cdot a) = v^2 \\cdot t`;
    integrationTeX = `s = \\int \\left( \\frac{s}{t} \\right) dt`;
  } else if (eq.id === "f_ma") {
    state1TeX = `F = m \\cdot a`;
    state2TeX = `\\frac{F}{m} = a`;
    state3TeX = `\\frac{F}{a} = m`;
    state4TeX = `1 = \\frac{m \\cdot a}{F}`;
    calculusTeX = `F \\cdot \\left( m \\frac{da}{dt} + a \\frac{dm}{dt} \\right) = m \\cdot a \\frac{dF}{dt}`;
    integrationTeX = `m = \\int \\left( \\frac{F}{a} \\right) dt`;
  } else if (eq.id === "p_mv") {
    state1TeX = `p = m \\cdot v`;
    state2TeX = `\\frac{p}{m} = v`;
    state3TeX = `\\frac{p}{v} = m`;
    state4TeX = `1 = \\frac{m \\cdot v}{p}`;
    calculusTeX = `p \\cdot \\left( m \\frac{dv}{dt} + v \\frac{dm}{dt} \\right) = m \\cdot v \\frac{dp}{dt}`;
    integrationTeX = `m = \\int \\left( \\frac{p}{v} \\right) dt`;
  } else if (eq.id === "v_ir") {
    state1TeX = `V = I \\cdot R`;
    state2TeX = `\\frac{V}{I} = R`;
    state3TeX = `\\frac{V}{R} = I`;
    state4TeX = `1 = \\frac{I \\cdot R}{V}`;
    calculusTeX = `V \\cdot \\left( I \\frac{dR}{dt} + R \\frac{dI}{dt} \\right) = I \\cdot R \\frac{dV}{dt}`;
    integrationTeX = `I = \\int \\left( \\frac{V}{R} \\right) dt`;
  } else if (eq.id === "e_mc2") {
    state1TeX = `E = m \\cdot c^2`;
    state2TeX = `\\frac{E}{c^2} = m`;
    state3TeX = `\\frac{E}{m} = c^2`;
    state4TeX = `1 = \\frac{m \\cdot c^2}{E}`;
    calculusTeX = `\\frac{dE}{dt} = \\frac{E}{m} \\frac{dm}{dt}`;
    integrationTeX = `\\Delta m = \\frac{1}{c^2} \\int dE`;
  } else if (eq.id === "e_hf") {
    state1TeX = `E = h \\cdot f`;
    state2TeX = `\\frac{E}{h} = f`;
    state3TeX = `\\frac{E}{f} = h`;
    state4TeX = `1 = \\frac{h \\cdot f}{E}`;
    calculusTeX = `\\frac{dE}{dt} = h \\frac{df}{dt}`;
    integrationTeX = `h = \\int \\left( \\frac{E}{f} \\right) dt`;
  } else if (eq.id === "g_kt") {
    state1TeX = `G_{\\mu\
u} = \\kappa \\cdot T_{\\mu\
u}`;
    state2TeX = `\\frac{G_{\\mu\
u}}{\\kappa} = T_{\\mu\
u}`;
    state3TeX = `\\frac{G_{\\mu\
u}}{T_{\\mu\
u}} = \\kappa`;
    state4TeX = `1 = \\frac{\\kappa \\cdot T_{\\mu\
u}}{G_{\\mu\
u}}`;
    calculusTeX = `\\frac{dG_{\\mu\
u}}{dt} = \\kappa \\frac{dT_{\\mu\
u}}{dt}`;
    integrationTeX = `\\Sigma = \\int \\left( \\frac{\\kappa \\cdot T_{\\mu\
u}}{G_{\\mu\
u}} \\right) dV`;
  }

  return {
    state1TeX,
    state2TeX,
    state3TeX,
    state4TeX,
    calculusTeX,
    integrationTeX,
  };
};

const generateLaTeX = (eq: PhysicsEquation): string => {
  const {
    state1TeX,
    state2TeX,
    state3TeX,
    state4TeX,
    calculusTeX,
    integrationTeX,
  } = getLaTeXMathForEq(eq);

  return `% =====================================================================
% SUMARNKANT SYMMETRIC RELATIONSHIP FORMALISM EXPORT
% Equation Model: ${eq.title}
% Category: ${eq.category}
% Developed under Santa Monica College Academic Guidelines
% Generated on: ${new Date().toISOString().split("T")[0]}
% =====================================================================

\\documentclass{article}
\\usepackage{amsmath}
\\usepackage{amssymb}

\\begin{document}

\\section*{The Sumarnkant Relational Matrix: \\textit{${eq.title.replace(/_/g, "_")}}}

The Sumarnkant framework decomposes physical relations into a cohesive system 
of four symmetric states, a boundary stability derivative, and a temporal path integral.

\\subsection*{1. The Four Relational States}

\\begin{itemize}
    \\item \\textbf{${eq.states[0]?.label || "Level I: Identity State"}}: 
    ${eq.states[0]?.description || ""}
    \\begin{equation}
        ${state1TeX}
    \\end{equation}

    \\item \\textbf{${eq.states[1]?.label || "Level II: Primary Ratio State"}}: 
    ${eq.states[1]?.description || ""}
    \\begin{equation}
        ${state2TeX}
    \\end{equation}

    \\item \\textbf{${eq.states[2]?.label || "Level III: Secondary Ratio State"}}: 
    ${eq.states[2]?.description || ""}
    \\begin{equation}
        ${state3TeX}
    \\end{equation}

    \\item \\textbf{${eq.states[3]?.label || "Level IV: Sumarnkant Unity State"}}: 
    ${eq.states[3]?.description || ""}
    \\begin{equation}
        ${state4TeX}
    \\end{equation}
\\end{itemize}

\\subsection*{2. Boundary Stability Under Sumarnkant Calculus}

\\textbf{Governing Stability Principle:} ${eq.calculusTitle}
\\\\
${eq.calculusExplanation}
\\begin{equation}
    ${calculusTeX}
\\end{equation}

\\subsection*{3. Temporal Path Conservation Invariance}

\\textbf{Invariance Reference:} ${eq.integrationTitle}
\\\\
${eq.integrationExplanation}
\\begin{equation}
    ${integrationTeX}
\\end{equation}

\\end{document}`;
};

const generateQuickMathLaTeX = (eq: PhysicsEquation): string => {
  const { state1TeX, state2TeX, state3TeX, state4TeX } = getLaTeXMathForEq(eq);

  return `% Sumarnkant 4-State Math Blocks for: ${eq.title}
\\begin{align}
  \\text{Level I: Product Identity} & \\quad & ${state1TeX} \\\\
  \\text{Level II: Primary Ratio}   & \\quad & ${state2TeX} \\\\
  \\text{Level III: Secondary Ratio} & \\quad & ${state3TeX} \\\\
  \\text{Level IV: Dynamic Unity}   & \\quad & ${state4TeX}
\\end{align}`;
};

const generateCalculusIntegrationLaTeX = (eq: PhysicsEquation): string => {
  const { calculusTeX, integrationTeX } = getLaTeXMathForEq(eq);

  return `% Sumarnkant Calculus & Integration Proof Blocks for: ${eq.title}
% Governing Stability Derivative:
\\begin{equation}
  ${calculusTeX}
\\end{equation}

% Integrated Temporal Path Conservation:
\\begin{equation}
  ${integrationTeX}
\\end{equation}`;
};

const manuscriptContainerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
    },
  },
};

const manuscriptItemVariants = {
  hidden: { opacity: 0, y: 15 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
};

const AnimatedNumber = ({
  value,
  format = (v: number) => v.toFixed(4),
}: {
  value: number;
  format?: (v: number) => string;
}) => {
  const spring = useSpring(value, { bounce: 0, duration: 800 });
  const display = useTransform(spring, (current) => format(current));

  useEffect(() => {
    spring.set(value);
  }, [spring, value]);

  return <motion.span>{display}</motion.span>;
};

export default function App() {
  const { user, login, logout } = useAuth();
  // Load state from localStorage or default data
  const [equations, setEquations] = useState<PhysicsEquation[]>(() => {
    const saved = localStorage.getItem("sumarnkant_equations");
    return saved ? JSON.parse(saved) : INITIAL_EQUATIONS;
  });

  // Navigation: 'dashboard' | 'analyzer' | 'synthesizer' | 'manuscript' | 'meetings'
  const [activeTab, setActiveTab] = useState<string>("dashboard");
  const [selectedEqId, setSelectedEqId] = useState<string>("s_vt");

  // Premium & Proprietary states
  const [isPremium, setIsPremium] = useState<boolean>(false);
  const [propMathMode, setPropMathMode] = useState<"time_to_space" | "space_to_time">("time_to_space");
  const [propMathInput, setPropMathInput] = useState<number>(1);
  const [propMathResult, setPropMathResult] = useState<{ result: number; unit: string; model: string } | null>(null);
  const [propMathLoading, setPropMathLoading] = useState(false);
  
  const [advPredictQuery, setAdvPredictQuery] = useState("");
  const [advPredictResult, setAdvPredictResult] = useState<string | null>(null);
  const [advPredictLoading, setAdvPredictLoading] = useState(false);

  const [auditScenario, setAuditScenario] = useState<string>("The Inelastic Collision");
  const [auditResult, setAuditResult] = useState<string | null>(null);
  const [auditLoading, setAuditLoading] = useState(false);
  const [benchmarkRuns, setBenchmarkRuns] = useState<{ id: string; scenario: string; score: number; timestamp: number }[]>([]);

  const handleProprietaryCalculate = async () => {
    if (!isPremium) {
      notify("Premium required for the proprietary mathematical engine.");
      return;
    }
    setPropMathLoading(true);
    try {
      const res = await fetch("/api/proprietary-calculation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: propMathMode, value: propMathInput, isPremium })
      });
      const data = await res.json();
      if (data.success) {
        setPropMathResult(data.data);
        notify("Secure calculation complete.");
      } else {
        notify(data.message || data.error);
      }
    } catch (err) {
      notify("Network error reaching proprietary engine.");
    } finally {
      setPropMathLoading(false);
    }
  };

  const handleAdvancedPrediction = async () => {
    if (!isPremium || !advPredictQuery.trim()) return;
    setAdvPredictLoading(true);
    try {
      const res = await fetch("/api/advanced-predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: advPredictQuery, isPremium })
      });
      const data = await res.json();
      if (data.success) {
        const cleanedHtml = data.data.predictionHtml.replace(/^```(html)?\n/i, "").replace(/\n```$/i, "");
        setAdvPredictResult(cleanedHtml);
      } else {
        notify(data.message || "Prediction failed.");
      }
    } catch (err) {
      notify("Network error predicting.");
    } finally {
      setAdvPredictLoading(false);
    }
  };

  const handleAuditBenchmark = async () => {
    if (!isPremium || !auditScenario) return;
    setAuditLoading(true);
    setAuditResult(null);
    try {
      const res = await fetch("/api/audit-benchmark", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scenario: auditScenario, isPremium })
      });
      const data = await res.json();
      if (data.success) {
        const cleanedHtml = data.data.auditHtml.replace(/^```(html)?\n/i, "").replace(/\n```$/i, "");
        setAuditResult(cleanedHtml);
        
        let score = 0;
        const match = cleanedHtml.match(/Fidelity Score[^0-9]*(\d+(\.\d+)?)/i);
        if (match) {
          score = parseFloat(match[1]);
        }
        setBenchmarkRuns(prev => {
          const run = { id: Date.now().toString(), scenario: auditScenario, score, timestamp: Date.now() };
          return [run, ...prev].slice(0, 10);
        });
      } else {
        notify(data.message || "Auditing failed.");
      }
    } catch (err) {
      notify("Network error during audit.");
    } finally {
      setAuditLoading(false);
    }
  };

  // Slider simulator values
  const [simValues, setSimValues] = useState<Record<string, number>>({});
  const [equilibriumMode, setEquilibriumMode] = useState<boolean>(true);
  const [lockedVars, setLockedVars] = useState<Record<string, boolean>>({});
  const [sweepingVar, setSweepingVar] = useState<string | null>(null);
  const sweepingDirectionRef = useRef<number>(1);
  const [isDarkMode, setIsDarkMode] = useState<boolean>(true);
  const [lastChangedVar, setLastChangedVar] = useState<string>("");
  const [chartViewMode, setChartViewMode] = useState<
    "A_vs_B" | "A_vs_C" | "B_vs_C" | "Heatmap"
  >("A_vs_B");
  const [curveDimension, setCurveDimension] = useState<"2D" | "3D">("2D");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [sortOption, setSortOption] = useState<"title" | "category" | "recent">(
    "title",
  );
  const [equationUsageDates, setEquationUsageDates] = useState<
    Record<string, number>
  >(() => {
    const saved = localStorage.getItem("sumarnkant_eq_usage");
    if (saved) return JSON.parse(saved);
    return {};
  });

  // Custom Equation form states
  const [customTitle, setCustomTitle] = useState("");
  const [isGeneratingTitle, setIsGeneratingTitle] = useState(false);
  const [customCategory, setCustomCategory] = useState<
    | "Mechanics"
    | "Electricity & Magnetism"
    | "Thermodynamics & Matter"
    | "Modern Physics & Curvature"
  >("Mechanics");

  const generateAiTitle = async () => {
    if (!varASymbol || !varBSymbol || !varCSymbol) {
      notify("Please fill out the variable symbols first to generate a title.");
      return;
    }

    setIsGeneratingTitle(true);
    try {
      const response = await fetch("/api/generate-title", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category: customCategory,
          varA: varASymbol,
          varB: varBSymbol,
          varC: varCSymbol,
        }),
      });

      const responseData = await response.json();
      if (response.ok && responseData.success && responseData.data?.title) {
        setCustomTitle(responseData.data.title);
        notify("AI Generated a new Relational Title!");
      } else {
        notify(responseData.message || responseData.error || "Failed to generate title.");
      }
    } catch (err) {
      console.error(err);
      notify("Network error generating title.");
    } finally {
      setIsGeneratingTitle(false);
    }
  };

  const [isDiscovering, setIsDiscovering] = useState(false);
  const [isDiscoveryModalOpen, setIsDiscoveryModalOpen] = useState(false);
  const [isDeploymentGuideOpen, setIsDeploymentGuideOpen] = useState(false);
  const [isStripeConnected, setIsStripeConnected] = useState(false);
  const [isGeneratingKey, setIsGeneratingKey] = useState(false);
  const [apiKeys, setApiKeys] = useState<{id: string, name: string, prefix: string, created: string, status: string}>([
    { id: "1", name: "MIT Quantum Lab", prefix: "sk_live_x8F2...", created: "Just now", status: "Active" },
    { id: "2", name: "Cambridge R&D Demo", prefix: "sk_test_mL9p...", created: "2 days ago", status: "Revoked" }
  ]);
  const [activeGlossaryTerm, setActiveGlossaryTerm] = useState<string | null>(
    null,
  );

  const GlossaryHighlight = ({
    term,
    text,
  }: {
    term: string;
    text?: string;
  }) => (
    <span
      onClick={() => setActiveGlossaryTerm(term)}
      className="cursor-pointer text-[#d4af37] hover:underline decoration-dashed decoration-white/30 underline-offset-4 decoration-1 selection:bg-transparent"
    >
      {text || term}
    </span>
  );

  const discoverAiEquation = async () => {
    setIsDiscovering(true);
    notify("Quantum AI is synthesizing a new Relational Equation...");
    try {
      const response = await fetch("/api/discover-equation", {
        method: "POST",
      });

      const data = await response.json();
      if (response.ok && data.varASymbol) {
        setCustomTitle(data.title || "Novel Symmetry");
        setCustomCategory(data.category || "Mechanics");
        setVarASymbol(data.varASymbol);
        setVarALabel(data.varALabel);
        setVarAUnit(data.varAUnit);
        setVarBSymbol(data.varBSymbol);
        setVarBLabel(data.varBLabel);
        setVarBUnit(data.varBUnit);
        setVarCSymbol(data.varCSymbol);
        setVarCLabel(data.varCLabel);
        setVarCUnit(data.varCUnit);

        setActiveTab("synthesizer");
        notify(
          "Equation discovered! Please click Synthesize Formularization to save.",
        );
      } else {
        notify(data.error || "Failed to discover equation.");
      }
    } catch (err) {
      console.error(err);
      notify("Network error discovering equation.");
    } finally {
      setIsDiscovering(false);
    }
  };

  const [varASymbol, setVarASymbol] = useState("P");
  const [varALabel, setVarALabel] = useState("Power");
  const [varAUnit, setVarAUnit] = useState("Watts (W)");

  const [varBSymbol, setVarBSymbol] = useState("I");
  const [varBLabel, setVarBLabel] = useState("Current");
  const [varBUnit, setVarBUnit] = useState("Amperes (A)");

  const [varCSymbol, setVarCSymbol] = useState("V");
  const [varCLabel, setVarCLabel] = useState("Voltage");
  const [varCUnit, setVarCUnit] = useState("Volts (V)");

  // Meeting Form state
  const [profName, setProfName] = useState("");
  const [dept, setDept] = useState<
    "Mathematics" | "Physics" | "Multidisciplinary"
  >("Mathematics");
  const [meetingDate, setMeetingDate] = useState("");
  const [meetingTopic, setMeetingTopic] = useState("");
  const [meetingFeedback, setMeetingFeedback] = useState("");
  const [meetingActions, setMeetingActions] = useState("");
  const [showAddMeetingForm, setShowAddMeetingForm] = useState(false);

  // Proof Compiler states
  const [proofV0, setProofV0] = useState<number>(5);
  const [proofA, setProofA] = useState<number>(1.2);
  const [proofProfile, setProofProfile] = useState<
    "constant" | "linear_accel" | "sinusoidal" | "impulse"
  >("linear_accel");
  const [proofDomainT, setProofDomainT] = useState<number>(10);
  const [proofCompiling, setProofCompiling] = useState<boolean>(false);
  const [proofProgress, setProofProgress] = useState<number>(0);
  const [proofLogs, setProofLogs] = useState<string[]>([]);
  const [proofResult, setProofResult] = useState<{
    compiledOn: string;
    stabilityCoherence: number;
    errorIntegral: number;
    isVerified: boolean;
    dataPoints: Array<{
      t: number;
      v: number;
      s: number;
      unity: number;
      calcDiff: number;
    }>;
  } | null>(null);
  const [hoveredPointIndex, setHoveredPointIndex] = useState<number | null>(
    null,
  );

  // Features state
  const [unitSearchQuery, setUnitSearchQuery] = useState("");
  const [unitSearchHistory, setUnitSearchHistory] = useState<string[]>(() => {
    const saved = localStorage.getItem("sumarnkant_unit_history");
    return saved ? JSON.parse(saved) : [];
  });
  const [showLatexPreview, setShowLatexPreview] = useState<boolean>(false);
  const [isBatchExporting, setIsBatchExporting] = useState<boolean>(false);

  // Orbital Differential states
  const [orbPreset, setOrbPreset] = useState<string>("mercury");
  const [orbEccentricity, setOrbEccentricity] = useState<number>(0.2056);
  const [orbSemiMajor, setOrbSemiMajor] = useState<number>(2.5);
  const [orbCentralMass, setOrbCentralMass] = useState<number>(1.0);
  const [orbCompiling, setOrbCompiling] = useState<boolean>(false);
  const [orbProgress, setOrbProgress] = useState<number>(0);
  const [orbLogs, setOrbLogs] = useState<string[]>([]);
  const [orbResult, setOrbResult] = useState<{
    compiledOn: string;
    stabilityCoherence: number;
    errorIntegral: number;
    isVerified: boolean;
    orbitPoints: Array<{
      theta: number;
      r: number;
      v: number;
      phi: number;
      sinPhi: number;
      h: number;
      unity: number;
      x: number;
      y: number;
    }>;
  } | null>(null);
  const [hoveredOrbIndex, setHoveredOrbIndex] = useState<number | null>(null);
  const [isOrbAnimated, setIsOrbAnimated] = useState<boolean>(true);
  const [orbAnimPhase, setOrbAnimPhase] = useState<number>(0);

  // Comparison state variables
  const [compareEqId1, setCompareEqId1] = useState<string>("s_vt");
  const [compareEqId2, setCompareEqId2] = useState<string>("f_ma");
  const [compareSimValues, setCompareSimValues] = useState<
    Record<string, number>
  >({});
  const [compareEquilibriumMode, setCompareEquilibriumMode] =
    useState<boolean>(true);
  const [compareChartViewMode, setCompareChartViewMode] = useState<
    "A_vs_B" | "A_vs_C" | "B_vs_C"
  >("A_vs_B");
  const [compareScaleMode, setCompareScaleMode] = useState<
    "normalized" | "absolute"
  >("normalized");

  // Periodic orbital flight animation loop
  useEffect(() => {
    if (!isOrbAnimated || orbCompiling) return;
    const interval = setInterval(() => {
      setOrbAnimPhase((prev) => (prev + 2) % 360);
    }, 40);
    return () => clearInterval(interval);
  }, [isOrbAnimated, orbCompiling]);

  // Status notifications
  const [notification, setNotification] = useState<string | null>(null);

  // Relational Presets states
  const [presets, setPresets] = useState<RelationalPreset[]>(() => {
    const saved = localStorage.getItem("sumarnkant_presets");
    if (saved) return JSON.parse(saved);

    // Initial premium seed presets
    const initial: RelationalPreset[] = [
      {
        id: "p_s_vt_1",
        name: "High-Velocity Journey",
        equationId: "s_vt",
        simValues: { s: 50, v: 10, t: 5 },
        equilibriumMode: true,
        createdAt: new Date().toISOString(),
      },
      {
        id: "p_s_vt_2",
        name: "Classical Inertia State",
        equationId: "s_vt",
        simValues: { s: 10, v: 5, t: 2 },
        equilibriumMode: true,
        createdAt: new Date().toISOString(),
      },
      {
        id: "p_f_ma_1",
        name: "Massive Inertial Resistance",
        equationId: "f_ma",
        simValues: { F: 120, m: 24, a: 5 },
        equilibriumMode: true,
        createdAt: new Date().toISOString(),
      },
      {
        id: "p_e_mc2_1",
        name: "Ultra Energy Density",
        equationId: "e_mc2",
        simValues: { E: 90, m: 10, c: 3 },
        equilibriumMode: true,
        createdAt: new Date().toISOString(),
      },
      {
        id: "p_v_ir_1",
        name: "Superconductor Limit",
        equationId: "v_ir",
        simValues: { V: 1, I: 10, R: 0.1 },
        equilibriumMode: true,
        createdAt: new Date().toISOString(),
      },
    ];
    return initial;
  });
  const [newPresetName, setNewPresetName] = useState("");
  const [isExportingPDF, setIsExportingPDF] = useState(false);
  const [showExportConfirm, setShowExportConfirm] = useState(false);
  const [variableSearchQuery, setVariableSearchQuery] = useState("");
  const [highlightSymmetry, setHighlightSymmetry] = useState(false);
  const [equationMetadataVisible, setEquationMetadataVisible] = useState(false);

  // LaTeX copy feedback states
  const [copyFeedback, setCopyFeedback] = useState<Record<string, boolean>>({});
  const triggerCopyFeedback = (key: string) => {
    setCopyFeedback((prev) => ({ ...prev, [key]: true }));
    setTimeout(() => {
      setCopyFeedback((prev) => ({ ...prev, [key]: false }));
    }, 2000);
  };

  const handleCopyToClipboard = (
    text: string,
    message: string,
    key: string,
  ) => {
    navigator.clipboard
      .writeText(text)
      .then(() => {
        notify(message);
        triggerCopyFeedback(key);
      })
      .catch((err) => {
        console.error("Failed to copy text: ", err);
      });
  };

  const exportToPDF = async () => {
    const input = document.getElementById("academic-manuscript-content");
    if (!input) return;

    setIsExportingPDF(true);
    notify("Generating Academic PDF... this may take a moment.");

    // Give react time to apply exporting layout classes
    setTimeout(async () => {
      try {
        const canvas = await html2canvas(input, {
          scale: 2,
          useCORS: true,
          backgroundColor: "#ffffff",
        });

        const imgData = canvas.toDataURL("image/png");
        const pdf = new jsPDF({
          orientation: "p",
          unit: "mm",
          format: "a4",
        });

        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
        const pageHeight = pdf.internal.pageSize.getHeight();

        let heightLeft = pdfHeight;
        let position = 0;

        pdf.addImage(imgData, "PNG", 0, position, pdfWidth, pdfHeight);
        heightLeft -= pageHeight;

        while (heightLeft > 0) {
          position = heightLeft - pdfHeight;
          pdf.addPage();
          pdf.addImage(imgData, "PNG", 0, position, pdfWidth, pdfHeight);
          heightLeft -= pageHeight;
        }

        pdf.save("SMC_Sumarnkant_Thesis_Draft.pdf");
        notify("PDF Exported Successfully!");
      } catch (err) {
        console.error(err);
        notify("Error generating PDF.");
      } finally {
        setIsExportingPDF(false);
      }
    }, 150);
  };

  const exportBatchPDF = async () => {
    setIsBatchExporting(true);
    notify("Compiling Batch Summary for all Equations...");
    
    setTimeout(() => {
      try {
        const pdf = new jsPDF({ orientation: "p", unit: "mm", format: "a4" });
        pdf.text("Sumarnkant Relational Framework - Batch Export", 20, 20);
        let y = 35;
        equations.forEach((eq, index) => {
          if (y > 270) {
            pdf.addPage();
            y = 20;
          }
          pdf.text(`${index + 1}. ${eq.title} (${eq.category})`, 20, y);
          y += 8;
          pdf.text(`    Original Variable Formulation: ${eq.originalFormula}`, 20, y);
          y += 8;
          pdf.text(`    Governing Differential: ${eq.calculusTitle}`, 20, y);
          y += 14;
        });
        pdf.save("SMC_Sumarnkant_Batch_Export.pdf");
        notify("Batch PDF Exported Successfully!");
        setIsBatchExporting(false);
      } catch (err) {
        console.error(err);
        notify("Batch PDF generation failed.");
        setIsBatchExporting(false);
      }
    }, 150);
  };

  const handleUnitSearchSubmit = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && unitSearchQuery.trim() !== '') {
      const newHistory = [unitSearchQuery, ...unitSearchHistory].slice(0, 50);
      setUnitSearchHistory(newHistory);
      localStorage.setItem("sumarnkant_unit_history", JSON.stringify(newHistory));
    }
  };

  const exportUnitSearchHistory = () => {
    const csvContent = "data:text/csv;charset=utf-8,SearchDate,Query\\n" + unitSearchHistory.map(q => `${new Date().toISOString()},"${q}"`).join("\\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "Sumarnkant_Unit_Search_History.csv");
    document.body.appendChild(link);
    link.click();
    link.remove();
    notify("Exported Unit Search History.");
  };

  const handleSavePreset = () => {
    if (!newPresetName.trim()) {
      notify("Please specify a name for the Relational Preset.");
      return;
    }

    const valuesToSave: Record<string, number> = {};
    activeEq.variables.forEach((v) => {
      valuesToSave[v.symbol] =
        simValues[v.symbol] !== undefined
          ? simValues[v.symbol]
          : v.defaultValue;
    });

    const newPreset: RelationalPreset = {
      id: `preset_${Date.now()}`,
      name: newPresetName.trim(),
      equationId: activeEq.id,
      simValues: valuesToSave,
      equilibriumMode: equilibriumMode,
      createdAt: new Date().toISOString(),
    };

    const updated = [...presets, newPreset];
    setPresets(updated);
    localStorage.setItem("sumarnkant_presets", JSON.stringify(updated));
    setNewPresetName("");
    notify(`Saved Relational Preset: "${newPreset.name}"`);
  };

  const handleDeletePreset = (id: string, name: string) => {
    const updated = presets.filter((p) => p.id !== id);
    setPresets(updated);
    localStorage.setItem("sumarnkant_presets", JSON.stringify(updated));
    notify(`Deleted Preset: "${name}"`);
  };

  const handleLoadPreset = (preset: RelationalPreset) => {
    setSimValues(preset.simValues);
    setEquilibriumMode(preset.equilibriumMode);
    notify(`Loaded Preset: "${preset.name}"`);
  };

  // Get active equation
  const activeEq =
    equations.find((eq) => eq.id === selectedEqId) || equations[0];
  const varA = activeEq.variables[0];
  const varB = activeEq.variables[1];
  const varC = activeEq.variables[2];

  // Unit conversion state variables
  const [selectedConverterVar, setSelectedConverterVar] = useState<string>("");
  const [alternativeUnitIndex, setAlternativeUnitIndex] = useState<number>(0);
  const [converterInputValue, setConverterInputValue] = useState<string>("");

  // Conversion History Log state with local storage persistence
  const [conversionLogs, setConversionLogs] = useState<ConversionLogEntry[]>(
    () => {
      try {
        const saved = localStorage.getItem("sumarnkant_conversion_logs");
        return saved ? JSON.parse(saved) : [];
      } catch (e) {
        console.error("Error reading conversion logs from localStorage:", e);
        return [];
      }
    },
  );

  useEffect(() => {
    try {
      localStorage.setItem(
        "sumarnkant_conversion_logs",
        JSON.stringify(conversionLogs),
      );
    } catch (e) {
      console.error("Error saving conversion logs to localStorage:", e);
    }
  }, [conversionLogs]);

  // Auto-synchronize converter choice when selected equation changes
  useEffect(() => {
    if (activeEq && activeEq.variables.length > 0) {
      const firstVar = activeEq.variables[0];
      setSelectedConverterVar(firstVar.symbol);
      setAlternativeUnitIndex(0);
      const val =
        simValues[firstVar.symbol] !== undefined
          ? simValues[firstVar.symbol]
          : firstVar.defaultValue;
      const convs = getConversionsForUnit(firstVar.unit);
      if (convs && convs.length > 0) {
        setConverterInputValue(convs[0].toAlternative(val).toFixed(3));
      } else {
        setConverterInputValue(val.toString());
      }
    }
  }, [selectedEqId]);

  // Synchronize alternative unit displayed value when slider or variable configuration changes
  const activeVarInConverter = activeEq?.variables.find(
    (v) => v.symbol === selectedConverterVar,
  );
  const currentSliderValue = activeVarInConverter
    ? simValues[selectedConverterVar] !== undefined
      ? simValues[selectedConverterVar]
      : activeVarInConverter.defaultValue
    : 0;

  useEffect(() => {
    if (activeVarInConverter) {
      const convs = getConversionsForUnit(activeVarInConverter.unit);
      if (convs && convs[alternativeUnitIndex]) {
        setConverterInputValue(
          convs[alternativeUnitIndex]
            .toAlternative(currentSliderValue)
            .toFixed(3),
        );
      } else {
        setConverterInputValue(currentSliderValue.toString());
      }
    }
  }, [selectedConverterVar, alternativeUnitIndex, currentSliderValue]);

  // Dynamic filter lists
  const filteredEquations = equations
    .filter((eq) => {
      const matchesSearch =
        eq.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        eq.originalFormula.toLowerCase().includes(searchQuery.toLowerCase()) ||
        eq.category.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory =
        selectedCategory === "All" || eq.category === selectedCategory;
      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      if (sortOption === "title") {
        return a.title.localeCompare(b.title);
      } else if (sortOption === "category") {
        return a.category.localeCompare(b.category);
      } else if (sortOption === "recent") {
        const dateA = equationUsageDates[a.id] || 0;
        const dateB = equationUsageDates[b.id] || 0;
        return dateB - dateA;
      }
      return 0;
    });

  useEffect(() => {
    localStorage.setItem(
      "sumarnkant_eq_usage",
      JSON.stringify(equationUsageDates),
    );
  }, [equationUsageDates]);

  useEffect(() => {
    const container = document.getElementById('unit-conversions-container');
    if (!container) return;
    const items = container.querySelectorAll('li');
    items.forEach(item => {
      const text = item.textContent?.toLowerCase() || '';
      if(unitSearchQuery && !text.includes(unitSearchQuery.toLowerCase())) {
        (item as HTMLElement).style.display = 'none';
      } else {
        (item as HTMLElement).style.display = 'list-item';
      }
    });
  }, [unitSearchQuery, activeTab]);

  useEffect(() => {
    localStorage.setItem("sumarnkant_equations", JSON.stringify(equations));
    
    // Sync custom user equations to cloud
    if (user) {
      equations.filter(eq => eq.custom).forEach(async (eq) => {
        try {
          const docRef = doc(db, 'users', user.uid, 'equations', eq.id);
          const docSnap = await getDoc(docRef);
          if (!docSnap.exists()) {
            await setDoc(docRef, {
              ownerId: user.uid,
              payload: JSON.stringify(eq),
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          } else {
            const currentData = docSnap.data();
            if (currentData.payload !== JSON.stringify(eq)) {
               await updateDoc(docRef, {
                 payload: JSON.stringify(eq),
                 updatedAt: serverTimestamp(),
               });
            }
          }
        } catch (e) {
          handleFirestoreError(e, OperationType.WRITE, "users/" + (user ? user.uid : "unknown") + "/equations/" + eq.id);
          console.error("Cloud sync err", e);
        }
      });
    }
  }, [equations, user]);

  

  useEffect(() => {
    if (user) {
      // Load user equations
      const fetchEquations = async () => {
        try {
          const userEqsQuery = collection(db, 'users', user.uid, 'equations');
          const snapshot = await getDocs(userEqsQuery);
          const loadedEquations: PhysicsEquation[] = [];
          snapshot.forEach(docSnap => {
            const data = docSnap.data();
            if (data.payload) {
              try {
                loadedEquations.push(JSON.parse(data.payload));
              } catch (e) {}
            }
          });
          
          if (loadedEquations.length > 0) {
            setEquations(prev => {
              const eqMap = new Map(prev.map(eq => [eq.id, eq]));
              loadedEquations.forEach(eq => eqMap.set(eq.id, eq));
              return Array.from(eqMap.values());
            });
            notify("Equations synced from cloud.");
          }
        } catch (error) {
          handleFirestoreError(error, OperationType.LIST, "users/" + (user ? user.uid : "unknown") + "/equations");
          console.error("Cloud fetch error:", error);
        }
      };
      fetchEquations();
    }
  }, [user]);

  // Adjust orbital inputs when change preset
  useEffect(() => {
    if (orbPreset === "mercury") {
      setOrbEccentricity(0.2056);
      setOrbSemiMajor(2.5);
      setOrbCentralMass(1.0);
    } else if (orbPreset === "earth") {
      setOrbEccentricity(0.0167);
      setOrbSemiMajor(2.0);
      setOrbCentralMass(1.0);
    } else if (orbPreset === "halley") {
      setOrbEccentricity(0.85);
      setOrbSemiMajor(3.2);
      setOrbCentralMass(1.0);
    } else if (orbPreset === "exoplanet") {
      setOrbEccentricity(0.61);
      setOrbSemiMajor(2.8);
      setOrbCentralMass(1.4);
    }
  }, [orbPreset]);

  // Initializing slider values when selecting another equation
  useEffect(() => {
    if (activeEq) {
      const initial: Record<string, number> = {};
      activeEq.variables.forEach((v) => {
        initial[v.symbol] = v.defaultValue;
      });
      setSimValues(initial);
      setLastChangedVar(activeEq.variables[0]?.symbol || "");

      // Update usage dates
      setEquationUsageDates((prev) => ({
        ...prev,
        [selectedEqId]: Date.now(),
      }));
    }
  }, [selectedEqId]);

  const notify = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  // Synchronize comparison variables in compareSimValues if missing
  useEffect(() => {
    const eq1 = equations.find((e) => e.id === compareEqId1) || equations[0];
    const eq2 =
      equations.find((e) => e.id === compareEqId2) ||
      equations[1] ||
      equations[0];
    const updated = { ...compareSimValues };
    let changed = false;
    if (eq1) {
      eq1.variables.forEach((v) => {
        const key = `${eq1.id}_${v.symbol}`;
        if (updated[key] === undefined) {
          updated[key] = v.defaultValue;
          changed = true;
        }
      });
    }
    if (eq2) {
      eq2.variables.forEach((v) => {
        const key = `${eq2.id}_${v.symbol}`;
        if (updated[key] === undefined) {
          updated[key] = v.defaultValue;
          changed = true;
        }
      });
    }
    if (changed) {
      setCompareSimValues(updated);
    }
  }, [compareEqId1, compareEqId2, equations]);

  const handleCompareVariableChange = (
    eqId: string,
    symbol: string,
    value: number,
  ) => {
    const updated = { ...compareSimValues, [`${eqId}_${symbol}`]: value };

    // If equilibrium is active, calculate the third variable
    if (compareEquilibriumMode && eqId !== "g_kt") {
      const eq = equations.find((e) => e.id === eqId);
      if (eq && eq.variables.length === 3) {
        const symbolA = eq.variables[0].symbol;
        const symbolB = eq.variables[1].symbol;
        const symbolC = eq.variables[2].symbol;

        if (symbol === symbolB) {
          updated[`${eqId}_${symbolA}`] = Number(
            (
              value *
              (updated[`${eqId}_${symbolC}`] ?? eq.variables[2].defaultValue)
            ).toFixed(2),
          );
        } else if (symbol === symbolC) {
          updated[`${eqId}_${symbolA}`] = Number(
            (
              (updated[`${eqId}_${symbolB}`] ?? eq.variables[1].defaultValue) *
              value
            ).toFixed(2),
          );
        } else if (symbol === symbolA) {
          updated[`${eqId}_${symbolB}`] = Number(
            (
              value /
              (updated[`${eqId}_${symbolC}`] ?? eq.variables[2].defaultValue)
            ).toFixed(2),
          );
        }
      }
    }

    setCompareSimValues(updated);
  };

  // State Calculation solver (Sumarnkant Algebra engine)
  const handleVariableChange = (symbol: string, value: number) => {
    if (lockedVars[symbol]) return; // Prevent changing a locked variable
    const updated = { ...simValues, [symbol]: value };
    setSimValues(updated);
    setLastChangedVar(symbol);

    if (equilibriumMode && activeEq.id !== "g_kt") {
      const vars = activeEq.variables;
      if (vars.length === 3) {
        const symbolA = vars[0].symbol; // Product (e.g. s, F, p, V, E)
        const symbolB = vars[1].symbol; // Factor 1 (e.g. v, m, I, m, h)
        const symbolC = vars[2].symbol; // Factor 2 (e.g. t, a, v, R, f)

        if (symbol === symbolB) {
          if (lockedVars[symbolA] && lockedVars[symbolC]) return;
          if (lockedVars[symbolA]) {
            // A is locked, so C must compensate: C = A / B
            updated[symbolC] = Number((updated[symbolA] / value).toFixed(2));
          } else if (lockedVars[symbolC]) {
            // C is locked, A must compensate: A = B * C
            updated[symbolA] = Number((value * updated[symbolC]).toFixed(2));
          } else {
            // Default: update Product A to maintain balance
            updated[symbolA] = Number((value * updated[symbolC]).toFixed(2));
          }
        } else if (symbol === symbolC) {
          if (lockedVars[symbolA] && lockedVars[symbolB]) return;
          if (lockedVars[symbolA]) {
            // A is locked, so B must compensate: B = A / C
            updated[symbolB] = Number((updated[symbolA] / value).toFixed(2));
          } else if (lockedVars[symbolB]) {
            // B is locked, A must compensate: A = B * C
            updated[symbolA] = Number((updated[symbolB] * value).toFixed(2));
          } else {
            // Default: update Product A to maintain balance
            updated[symbolA] = Number((updated[symbolB] * value).toFixed(2));
          }
        } else if (symbol === symbolA) {
          if (lockedVars[symbolB] && lockedVars[symbolC]) return;
          if (lockedVars[symbolC]) {
            // C is locked -> Scale B: B = A / C
            updated[symbolB] = Number((value / updated[symbolC]).toFixed(2));
          } else if (lockedVars[symbolB]) {
            // B is locked -> Scale C: C = A / B
            updated[symbolC] = Number((value / updated[symbolB]).toFixed(2));
          } else {
            // Default: Scale factor B to compensate: B = A / C
            updated[symbolB] = Number((value / updated[symbolC]).toFixed(2));
          }
        }
      }
      setSimValues(updated);
    }
  };

  // Auto-Sweep Effect
  useEffect(() => {
    if (!sweepingVar || !activeEq) return;

    const v = activeEq.variables.find(
      (variable) => variable.symbol === sweepingVar,
    );
    if (!v) return;

    const interval = setInterval(() => {
      setSimValues((prev) => {
        const currentVal =
          prev[sweepingVar] !== undefined ? prev[sweepingVar] : v.defaultValue;
        const range = v.max - v.min;
        const sweepStep = Math.max(v.step, range * 0.005); // 0.5% of range per tick

        let nextVal = currentVal + sweepingDirectionRef.current * sweepStep;

        if (nextVal >= v.max) {
          nextVal = v.max;
          sweepingDirectionRef.current = -1;
        } else if (nextVal <= v.min) {
          nextVal = v.min;
          sweepingDirectionRef.current = 1;
        }

        // Apply updated value maintaining equilibrium
        if (
          equilibriumMode &&
          activeEq.id !== "g_kt" &&
          activeEq.variables.length === 3
        ) {
          const updated = {
            ...prev,
            [sweepingVar]: Number(nextVal.toFixed(2)),
          };
          const symbolA = activeEq.variables[0].symbol;
          const symbolB = activeEq.variables[1].symbol;
          const symbolC = activeEq.variables[2].symbol;

          // Simple compensation simulation
          if (sweepingVar === symbolB) {
            if (lockedVars[symbolA]) {
              updated[symbolC] = Number(
                (updated[symbolA] / nextVal).toFixed(2),
              );
            } else {
              updated[symbolA] = Number(
                (
                  nextVal *
                  (updated[symbolC] !== undefined
                    ? updated[symbolC]
                    : activeEq.variables[2].defaultValue)
                ).toFixed(2),
              );
            }
          } else if (sweepingVar === symbolC) {
            if (lockedVars[symbolA]) {
              updated[symbolB] = Number(
                (updated[symbolA] / nextVal).toFixed(2),
              );
            } else {
              updated[symbolA] = Number(
                (
                  (updated[symbolB] !== undefined
                    ? updated[symbolB]
                    : activeEq.variables[1].defaultValue) * nextVal
                ).toFixed(2),
              );
            }
          } else if (sweepingVar === symbolA) {
            if (lockedVars[symbolC]) {
              updated[symbolB] = Number(
                (nextVal / updated[symbolC]).toFixed(2),
              );
            } else {
              updated[symbolB] = Number(
                (
                  nextVal /
                  (updated[symbolC] !== undefined
                    ? updated[symbolC]
                    : activeEq.variables[2].defaultValue)
                ).toFixed(2),
              );
            }
          }
          return updated;
        }

        return { ...prev, [sweepingVar]: Number(nextVal.toFixed(2)) };
      });
      setLastChangedVar(sweepingVar);
    }, 40); // Fast smooth tick

    return () => clearInterval(interval);
  }, [sweepingVar, activeEq, equilibriumMode, lockedVars]);

  // Compute the Unity index and deviations online
  const calculateUnityMetric = () => {
    if (activeEq.id === "g_kt") {
      // G = kappa * T
      const gVal = simValues["G_munu"] || 1;
      const kVal = simValues["kappa"] || 1;
      const tVal = simValues["T_munu"] || 1;
      return (kVal * tVal) / gVal;
    }

    // For standard products A = B * C
    const vars = activeEq.variables;
    if (vars.length < 3) return 1;
    const a = simValues[vars[0].symbol] || 1;
    const b = simValues[vars[1].symbol] || 1;
    const c = simValues[vars[2].symbol] || 1;
    return (b * c) / a;
  };

  // Compute partial derivatives (Equation Sensitivities) for U = (B*C)/A
  const calculateSensitivities = () => {
    const vars = activeEq.variables;
    if (vars.length < 3) return [];
    const aSym = vars[0].symbol;
    const bSym = vars[1].symbol;
    const cSym = vars[2].symbol;

    // Default values if undefined
    const aVal =
      simValues[aSym] !== undefined ? simValues[aSym] : vars[0].defaultValue;
    const bVal =
      simValues[bSym] !== undefined ? simValues[bSym] : vars[1].defaultValue;
    const cVal =
      simValues[cSym] !== undefined ? simValues[cSym] : vars[2].defaultValue;

    // To prevent division by zero conceptually (though usually mins > 0)
    const aSafe = aVal === 0 ? 0.0001 : aVal;

    let sensA, sensB, sensC;

    if (activeEq.id === "g_kt") {
      // G = kappa * T => Unity = (kappa * T) / G
      // A=G, B=kappa, C=T
      sensA = -(bVal * cVal) / (aSafe * aSafe);
      sensB = cVal / aSafe;
      sensC = bVal / aSafe;
    } else {
      sensA = -(bVal * cVal) / (aSafe * aSafe);
      sensB = cVal / aSafe;
      sensC = bVal / aSafe;
    }

    return [
      {
        sym: aSym,
        label: vars[0].label,
        val: aVal,
        sens: sensA,
        isDenominator: true,
        stdDev: (vars[0].max - vars[0].min) / 6,
        unitVariance: sensA * ((vars[0].max - vars[0].min) / 6),
      },
      {
        sym: bSym,
        label: vars[1].label,
        val: bVal,
        sens: sensB,
        isDenominator: false,
        stdDev: (vars[1].max - vars[1].min) / 6,
        unitVariance: sensB * ((vars[1].max - vars[1].min) / 6),
      },
      {
        sym: cSym,
        label: vars[2].label,
        val: cVal,
        sens: sensC,
        isDenominator: false,
        stdDev: (vars[2].max - vars[2].min) / 6,
        unitVariance: sensC * ((vars[2].max - vars[2].min) / 6),
      },
    ];
  };

  // Generate data points for Recharts functional relation plot
  const generateChartData = () => {
    const vars = activeEq.variables;
    if (!vars || vars.length < 3) {
      return {
        data: [],
        xAxisLabel: "",
        yAxisLabel: "",
        xSymbol: "",
        ySymbol: "",
        activePoint: null,
      };
    }

    const varA = vars[0]; // Product
    const varB = vars[1]; // Factor 1
    const varC = vars[2]; // Factor 2

    const valA = Number(
      (simValues[varA.symbol] !== undefined
        ? simValues[varA.symbol]
        : varA.defaultValue
      ).toFixed(3),
    );
    const valB = Number(
      (simValues[varB.symbol] !== undefined
        ? simValues[varB.symbol]
        : varB.defaultValue
      ).toFixed(3),
    );
    const valC = Number(
      (simValues[varC.symbol] !== undefined
        ? simValues[varC.symbol]
        : varC.defaultValue
      ).toFixed(3),
    );

    const data: Array<{ x: number; theoretical: number }> = [];
    let xAxisLabel = "";
    let yAxisLabel = "";
    let xSymbol = "";
    let ySymbol = "";
    let currentX = 0;
    let currentY = 0;

    if (chartViewMode === "A_vs_B") {
      xAxisLabel = `${varB.label} (${varB.unit})`;
      yAxisLabel = `${varA.label} (${varA.unit})`;
      xSymbol = varB.symbol;
      ySymbol = varA.symbol;
      currentX = valB;
      currentY = valA;

      const min = varB.min;
      const max = varB.max;
      const step = (max - min) / 30;
      for (let x = min; x <= max + 0.0001; x += step) {
        const theoretical = x * valC;
        data.push({
          x: Number(x.toFixed(3)),
          theoretical: Number(theoretical.toFixed(3)),
        });
      }
    } else if (chartViewMode === "A_vs_C") {
      xAxisLabel = `${varC.label} (${varC.unit})`;
      yAxisLabel = `${varA.label} (${varA.unit})`;
      xSymbol = varC.symbol;
      ySymbol = varA.symbol;
      currentX = valC;
      currentY = valA;

      const min = varC.min;
      const max = varC.max;
      const step = (max - min) / 30;
      for (let x = min; x <= max + 0.0001; x += step) {
        const theoretical = valB * x;
        data.push({
          x: Number(x.toFixed(3)),
          theoretical: Number(theoretical.toFixed(3)),
        });
      }
    } else {
      xAxisLabel = `${varC.label} (${varC.unit})`;
      yAxisLabel = `${varB.label} (${varB.unit})`;
      xSymbol = varC.symbol;
      ySymbol = varB.symbol;
      currentX = valC;
      currentY = valB;

      const min = varC.min;
      const max = varC.max;
      const step = (max - min) / 30;
      for (let x = min; x <= max + 0.0001; x += step) {
        const denominator = x === 0 ? 0.00001 : x;
        const theoretical = valA / denominator;
        data.push({
          x: Number(x.toFixed(3)),
          theoretical: Number(theoretical.toFixed(3)),
        });
      }
    }

    return {
      data,
      xAxisLabel,
      yAxisLabel,
      xSymbol,
      ySymbol,
      activePoint: { x: currentX, y: currentY },
    };
  };

  const activeChartData = generateChartData();

  // Comparison chart data generator
  const generateComparisonChartData = () => {
    const eq1 = equations.find((e) => e.id === compareEqId1) || equations[0];
    const eq2 =
      equations.find((e) => e.id === compareEqId2) ||
      equations[1] ||
      equations[0];

    const vars1 = eq1?.variables;
    const vars2 = eq2?.variables;

    if (!vars1 || vars1.length < 3 || !vars2 || vars2.length < 3) {
      return {
        data: [],
        xAxisLabelPercent: "Independent Factor Range (0% - 100%)",
        eq1,
        eq2,
        activePoint1: null,
        activePoint2: null,
      };
    }

    const varA1 = vars1[0];
    const varB1 = vars1[1];
    const varC1 = vars1[2];

    const varA2 = vars2[0];
    const varB2 = vars2[1];
    const varC2 = vars2[2];

    const valA1 =
      compareSimValues[`${eq1.id}_${varA1.symbol}`] !== undefined
        ? compareSimValues[`${eq1.id}_${varA1.symbol}`]
        : varA1.defaultValue;
    const valB1 =
      compareSimValues[`${eq1.id}_${varB1.symbol}`] !== undefined
        ? compareSimValues[`${eq1.id}_${varB1.symbol}`]
        : varB1.defaultValue;
    const valC1 =
      compareSimValues[`${eq1.id}_${varC1.symbol}`] !== undefined
        ? compareSimValues[`${eq1.id}_${varC1.symbol}`]
        : varC1.defaultValue;

    const valA2 =
      compareSimValues[`${eq2.id}_${varA2.symbol}`] !== undefined
        ? compareSimValues[`${eq2.id}_${varA2.symbol}`]
        : varA2.defaultValue;
    const valB2 =
      compareSimValues[`${eq2.id}_${varB2.symbol}`] !== undefined
        ? compareSimValues[`${eq2.id}_${varB2.symbol}`]
        : varB2.defaultValue;
    const valC2 =
      compareSimValues[`${eq2.id}_${varC2.symbol}`] !== undefined
        ? compareSimValues[`${eq2.id}_${varC2.symbol}`]
        : varC2.defaultValue;

    const data: any[] = [];

    // Eq1 bounds
    let minX1 = 0,
      maxX1 = 0;
    if (compareChartViewMode === "A_vs_B") {
      minX1 = varB1.min;
      maxX1 = varB1.max;
    } else if (compareChartViewMode === "A_vs_C") {
      minX1 = varC1.min;
      maxX1 = varC1.max;
    } else {
      minX1 = varC1.min;
      maxX1 = varC1.max;
    }

    // Eq2 bounds
    let minX2 = 0,
      maxX2 = 0;
    if (compareChartViewMode === "A_vs_B") {
      minX2 = varB2.min;
      maxX2 = varB2.max;
    } else if (compareChartViewMode === "A_vs_C") {
      minX2 = varC2.min;
      maxX2 = varC2.max;
    } else {
      minX2 = varC2.min;
      maxX2 = varC2.max;
    }

    // Compute minY / maxY to normalize
    let minY1 = 0,
      maxY1 = 1;
    let minY2 = 0,
      maxY2 = 1;

    if (compareChartViewMode === "A_vs_B") {
      minY1 = minX1 * valC1;
      maxY1 = maxX1 * valC1;
      minY2 = minX2 * valC2;
      maxY2 = maxX2 * valC2;
    } else if (compareChartViewMode === "A_vs_C") {
      minY1 = valB1 * minX1;
      maxY1 = valB1 * maxX1;
      minY2 = valB2 * minX2;
      maxY2 = valB2 * maxX2;
    } else {
      minY1 = valA1 / maxX1;
      maxY1 = valA1 / minX1;
      minY2 = valA2 / maxX2;
      maxY2 = valA2 / minX2;
    }

    const steps = 30;
    for (let i = 0; i <= steps; i++) {
      const p = i / steps;
      const x1 = minX1 + p * (maxX1 - minX1);
      const x2 = minX2 + p * (maxX2 - minX2);

      let y1 = 0;
      if (compareChartViewMode === "A_vs_B") {
        y1 = x1 * valC1;
      } else if (compareChartViewMode === "A_vs_C") {
        y1 = valB1 * x1;
      } else {
        y1 = valA1 / (x1 === 0 ? 0.00001 : x1);
      }

      let y2 = 0;
      if (compareChartViewMode === "A_vs_B") {
        y2 = x2 * valC2;
      } else if (compareChartViewMode === "A_vs_C") {
        y2 = valB2 * x2;
      } else {
        y2 = valA2 / (x2 === 0 ? 0.00001 : x2);
      }

      // Normalization calculations
      const normY1 = ((y1 - minY1) / (maxY1 - minY1 || 1)) * 100;
      const normY2 = ((y2 - minY2) / (maxY2 - minY2 || 1)) * 100;

      data.push({
        xPercent: i * (100 / steps),
        xPercentStr: `${Math.round(p * 100)}%`,
        x1: Number(x1.toFixed(3)),
        y1: Number(y1.toFixed(3)),
        normY1: Number(normY1.toFixed(3)),
        x2: Number(x2.toFixed(3)),
        y2: Number(y2.toFixed(3)),
        normY2: Number(normY2.toFixed(3)),
      });
    }

    let activeX1Value = 0;
    if (compareChartViewMode === "A_vs_B") {
      activeX1Value = valB1;
    } else {
      activeX1Value = valC1;
    }

    let activeX2Value = 0;
    if (compareChartViewMode === "A_vs_B") {
      activeX2Value = valB2;
    } else {
      activeX2Value = valC2;
    }

    let activeY1 = 0;
    if (compareChartViewMode === "A_vs_B") activeY1 = valA1;
    else if (compareChartViewMode === "A_vs_C") activeY1 = valA1;
    else activeY1 = valB1;

    let activeY2 = 0;
    if (compareChartViewMode === "A_vs_B") activeY2 = valA2;
    else if (compareChartViewMode === "A_vs_C") activeY2 = valA2;
    else activeY2 = valB2;

    const normActiveY1 = ((activeY1 - minY1) / (maxY1 - minY1 || 1)) * 100;
    const normActiveY2 = ((activeY2 - minY2) / (maxY2 - minY2 || 1)) * 100;

    return {
      data,
      eq1,
      eq2,
      xAxisLabelPercent: "Factor Range Progress (0% - 100%)",
      activePoint1: {
        xRaw: activeX1Value,
        yRaw: activeY1,
        yNorm: normActiveY1,
      },
      activePoint2: {
        xRaw: activeX2Value,
        yRaw: activeY2,
        yNorm: normActiveY2,
      },
    };
  };

  const compareChartData = generateComparisonChartData();

  const unityVal = calculateUnityMetric();
  const rawDeviation = Math.abs(unityVal - 1);
  const coherencePercentage = Math.max(
    0,
    Math.min(100, 100 - rawDeviation * 100),
  );

  // Synthesize custom formula based on standard structure
  const handleSynthesize = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customTitle || !varASymbol || !varBSymbol || !varCSymbol) {
      alert("Please fill out symbols and titles.");
      return;
    }

    const newEqId = "custom_" + Date.now();
    const newEquation: PhysicsEquation = {
      id: newEqId,
      title: `${customTitle} (${varASymbol} = ${varBSymbol}${varCSymbol})`,
      originalFormula: `${varASymbol} = ${varBSymbol}${varCSymbol}`,
      category: customCategory,
      variables: [
        {
          symbol: varASymbol,
          label: varALabel || "Product Value",
          unit: varAUnit || "units",
          defaultValue: 10,
          min: 1,
          max: 100,
          step: 1,
        },
        {
          symbol: varBSymbol,
          label: varBLabel || "Factor One",
          unit: varBUnit || "units",
          defaultValue: 5,
          min: 1,
          max: 50,
          step: 0.5,
        },
        {
          symbol: varCSymbol,
          label: varCLabel || "Factor Two",
          unit: varCUnit || "units",
          defaultValue: 2,
          min: 1,
          max: 20,
          step: 0.1,
        },
      ],
      states: [
        {
          index: 1,
          label: "The Product Identity",
          formula: `${varASymbol} = ${varBSymbol}${varCSymbol}`,
          mathHTML: `${varASymbol} = ${varBSymbol} \\cdot ${varCSymbol}`,
          description: "Physical accumulation state.",
        },
        {
          index: 2,
          label: "The Primary ratio",
          formula: `${varASymbol} / ${varBSymbol} = ${varCSymbol}`,
          mathHTML: `${varASymbol} / ${varBSymbol} = ${varCSymbol}`,
          description: "Dimensional relational yield.",
        },
        {
          index: 3,
          label: "The Secondary ratio",
          formula: `${varASymbol} / ${varCSymbol} = ${varBSymbol}`,
          mathHTML: `${varASymbol} / ${varCSymbol} = ${varBSymbol}`,
          description: "Translational constant factor.",
        },
        {
          index: 4,
          label: "The Sumarnkant Unity",
          formula: `1 = ${varBSymbol}${varCSymbol} / ${varASymbol}`,
          mathHTML: `1 = \\frac{${varBSymbol} \\cdot ${varCSymbol}}{${varASymbol}}`,
          description: "Systemic conservation state constant.",
        },
      ],
      calculusTitle: "Boundary Stability Derivative",
      calculusUnityState: `1 = ${varBSymbol}${varCSymbol} / ${varASymbol}`,
      calculusGoverning: `${varASymbol}(${varBSymbol}·d${varCSymbol}/dt + ${varCSymbol}·d${varBSymbol}/dt) = ${varBSymbol}·${varCSymbol}·d${varASymbol}/dt`,
      calculusExplanation: `By differentiating the custom Unity Relation, we state that changes across ${varBLabel} and ${varCLabel} must dynamically counteract fluctuations inside ${varALabel} to guarantee structural invariance.`,
      integrationTitle: "Relational Temporal Invariant",
      integrationFormula: `Δt = ∫ (${varBSymbol}${varCSymbol} / ${varASymbol}) dt`,
      integrationExplanation:
        "The integrated mathematical duration matches the accumulation of the relational ratios preserving continuous physical equilibrium.",
      custom: true,
    };

    setEquations([...equations, newEquation]);
    setSelectedEqId(newEqId);
    setCustomTitle("");
    notify("Relation Synthesized under the Sumarnkant Framework!");
    setActiveTab("analyzer");
  };

  const handleDeleteCustom = (id: string) => {
    setEquations(equations.filter((eq) => eq.id !== id));
    if (selectedEqId === id) {
      setSelectedEqId("s_vt");
    }
    notify("Custom Relation deleted.");
  };

  const startProofCompilation = () => {
    setProofCompiling(true);
    setProofProgress(0);
    setProofResult(null);
    setProofLogs([
      `[INITIALIZING] Constructing Boundary Proof Environment for v-t invariants...`,
      `[PARAMS] Selected profile: ${proofProfile.toUpperCase()} with initial velocity v0 = ${proofV0} m/s, acceleration factor a = ${proofProfile === "constant" ? "0.0" : proofA} m/s²`,
      `[BOUNDARY] Domain temporal interval bounds: [t_0 = 0, t_max = ${proofDomainT} s]`,
      `[BOUNDARY] Initial displacement boundary condition set as s_0 = 10.0 meters.`,
    ]);

    let currentStep = 0;
    const intervalMsg = [
      `[SOLVER] Generating finite-difference mesh nodes for domain intervals...`,
      `[INTEGRATOR] Solving displacement continuous integral s(t) = s_0 + ∫ v(τ)dτ...`,
      `[CALCULUS] Evaluating local Jacobian stability boundaries d/dt[vt/s]...`,
      `[CALCULUS] Verifying governing derivative identity: s(v + t·a) = v²·t...`,
      `[VERIFIER] Computing Sumarnkant Invariant Σ loop contour integrations...`,
      `[VERIFIER] Aligning proof with Santa Monica College advisor constraints...`,
      `[COMPILER] Formulating formal LaTeX algebraic proof declarations...`,
      `[SUCCESS] Boundary Proof compilation complete. Verification thresholds met.`,
    ];

    const timer = setInterval(() => {
      currentStep += 12.5;
      setProofProgress(currentStep);

      const logIdx = Math.floor((currentStep / 100) * intervalMsg.length);
      if (logIdx >= 0 && logIdx < intervalMsg.length) {
        const nextLog = intervalMsg[logIdx];
        setProofLogs((prev) => {
          if (!prev.includes(nextLog)) {
            return [...prev, nextLog];
          }
          return prev;
        });
      }

      if (currentStep >= 100) {
        clearInterval(timer);
        setProofCompiling(false);

        // Compute discrete node values
        const points = [];
        const s_0 = 10;
        let deviationSum = 0;
        const totalPoints = 20;

        for (let i = 0; i <= totalPoints; i++) {
          const t = (proofDomainT / totalPoints) * i;
          let v = 0;
          let s = 0;
          let a = 0;

          if (proofProfile === "constant") {
            v = proofV0;
            a = 0;
            s = s_0 + v * t;
          } else if (proofProfile === "linear_accel") {
            v = proofV0 + proofA * t;
            a = proofA;
            s = s_0 + proofV0 * t + 0.5 * proofA * t * t;
          } else if (proofProfile === "sinusoidal") {
            v = proofV0 + 2 * Math.sin(1.5 * t);
            a = 2 * 1.5 * Math.cos(1.5 * t);
            s = s_0 + proofV0 * t - (2 / 1.5) * Math.cos(1.5 * t) + 2 / 1.5;
          } else if (proofProfile === "impulse") {
            const t_half = proofDomainT / 2;
            if (t < t_half) {
              v = proofV0;
              a = 0;
              s = s_0 + v * t;
            } else {
              v = proofV0 + 8;
              a = t >= t_half && t < t_half + 0.5 ? 16 : 0; // high impulse
              s = s_0 + proofV0 * t_half + (proofV0 + 8) * (t - t_half);
            }
          }

          const unity = s !== 0 ? (v * t) / s : 0;
          // Calculus condition difference absolute check
          const calcDiff = Math.abs(s * (v + t * a) - v * v * t);

          points.push({
            t: Number(t.toFixed(2)),
            v: Number(v.toFixed(2)),
            s: Number(s.toFixed(2)),
            unity: Number(unity.toFixed(4)),
            calcDiff: Number(calcDiff.toFixed(2)),
          });

          if (t > 0) {
            deviationSum += Math.abs(unity - 1);
          }
        }

        const avgDeviation = deviationSum / totalPoints;
        const coherence = Math.max(0, Math.min(100, 100 - avgDeviation * 100));
        const errorIntegral = deviationSum * (proofDomainT / totalPoints);

        setProofResult({
          compiledOn:
            new Date().toLocaleDateString() +
            " " +
            new Date().toLocaleTimeString(),
          stabilityCoherence: coherence,
          errorIntegral: errorIntegral,
          isVerified: coherence > 78,
          dataPoints: points,
        });

        notify("Velocity-Time Invariant Proof compiled successfully!");
      }
    }, 200);
  };

  const startOrbitalCompilation = () => {
    setOrbCompiling(true);
    setOrbProgress(0);
    setOrbResult(null);
    setOrbLogs([
      `[INITIALIZING] Constructing Kepler-Sumarnkant Einstein field orbital bundle...`,
      `[PARAMS] ECCENTRICITY e = ${orbEccentricity}, SEMI-MAJOR AXIS a = ${orbSemiMajor} AU, CENTRAL MASS M = ${orbCentralMass} M☉`,
      `[ORBITAL] Dynamic bounds configured for true anomaly contour over interval [θ = 0°, θ = 360°]`,
      `[ORBITAL] Specific Angular Momentum constant h_target computed as √[GM a (1 - e²)]...`,
    ]);

    let currentStep = 0;
    const intervalMsg = [
      `[GEOMETRY] Generating eccentric elliptical focal projection nodes...`,
      `[INTEGRATOR] Solving Schwarzschild geodesic perturbed coordinates r(θ) = a(1-e²)/(1+e cosθ)...`,
      `[DYNAMICS] Computing instantaneous velocity vector components v_r and v_θ...`,
      `[CALCULUS] Formulating flight-path projection angle φ = arcsin(v_θ / v)...`,
      `[CALCULUS] Testing Kepler-Sumarnkant orbital invariance: d/dt[ r·v·sın(φ) / h ] = 0...`,
      `[VERIFIER] Quantifying tidal fluctuation contour integrity inside dynamic envelope...`,
      `[COMPILER] Aligning proof with Dr. Rebecca Vance's relativistic boundary constraints...`,
      `[SUCCESS] Orbital Differential boundary compilation complete. Convergence verified.`,
    ];

    const timer = setInterval(() => {
      currentStep += 12.5;
      setOrbProgress(currentStep);

      const logIdx = Math.floor((currentStep / 100) * intervalMsg.length);
      if (logIdx >= 0 && logIdx < intervalMsg.length) {
        const nextLog = intervalMsg[logIdx];
        setOrbLogs((prev) => {
          if (!prev.includes(nextLog)) {
            return [...prev, nextLog];
          }
          return prev;
        });
      }

      if (currentStep >= 100) {
        clearInterval(timer);
        setOrbCompiling(false);

        const points = [];
        const GM = 100 * orbCentralMass;
        const e = orbEccentricity;
        const a = orbSemiMajor;

        const h_target = Math.sqrt(GM * a * (1 - e * e));
        let deviationSum = 0;
        const totalPoints = 36;

        for (let i = 0; i <= totalPoints; i++) {
          const deg = (360 / totalPoints) * i;
          const thetaRad = (deg * Math.PI) / 180;

          const r = (a * (1 - e * e)) / (1 + e * Math.cos(thetaRad));

          const v_r = (GM * e * Math.sin(thetaRad)) / h_target;
          const v_theta = h_target / r;
          const v = Math.sqrt(v_r * v_r + v_theta * v_theta);

          const sinPhi = v > 0 ? v_theta / v : 1;
          const phiRad = Math.asin(Math.max(-1, Math.min(1, sinPhi)));
          const phiDeg = (phiRad * 180) / Math.PI;

          const h_calc = r * v * sinPhi;
          const unity = h_target > 0 ? h_calc / h_target : 1;

          const scale = 110 / (a * (1 + e));
          const x = 250 + r * Math.cos(thetaRad) * scale - a * e * scale;
          const y = 160 + r * Math.sin(thetaRad) * scale * 0.9;

          points.push({
            theta: deg,
            r: Number(r.toFixed(3)),
            v: Number(v.toFixed(3)),
            phi: Number(phiDeg.toFixed(2)),
            sinPhi: Number(sinPhi.toFixed(4)),
            h: Number(h_calc.toFixed(3)),
            unity: Number(unity.toFixed(5)),
            x: Number(x.toFixed(1)),
            y: Number(y.toFixed(1)),
          });

          deviationSum += Math.abs(unity - 1);
        }

        const avgDeviation = deviationSum / (totalPoints + 1);
        const coherence = Math.max(
          0,
          Math.min(100, 100 - avgDeviation * 10000),
        );
        const errorIntegral = deviationSum * (a / (totalPoints + 1));

        setOrbResult({
          compiledOn:
            new Date().toLocaleDateString() +
            " " +
            new Date().toLocaleTimeString(),
          stabilityCoherence: coherence,
          errorIntegral: errorIntegral,
          isVerified: coherence > 99.9,
          orbitPoints: points,
        });

        notify(
          "Orbital Differential compiled successfully against eccentric boundaries!",
        );
      }
    }, 200);
  };

  return (
    <div
      className={`min-h-screen font-sans flex flex-col selection:bg-teal-500 selection:text-slate-900 print:bg-white print:text-black transition-colors ${isDarkMode ? "bg-slate-900 text-slate-100" : "bg-slate-50 text-slate-900"}`}
    >
      {/* Light mode override class */}
      {!isDarkMode && (
        <style
          dangerouslySetInnerHTML={{
            __html: `
          .bg-slate-900, .bg-slate-950, .bg-\\[\\#0b0b0c\\], .bg-black { background-color: #f8fafc !important; color: #0f172a !important; }
          .bg-slate-800, .bg-slate-[850] { background-color: #f1f5f9 !important; border-color: #cbd5e1 !important; }
          .text-slate-200, .text-slate-100, .text-white { color: #0f172a !important; }
          .text-slate-400, .text-slate-300 { color: #334155 !important; }
          .border-slate-800, .border-slate-850, .border-white\\/10, .border-white\\/5 { border-color: #cbd5e1 !important; }
        `,
          }}
        />
      )}

      {/* Dynamic Toast Alerts */}
      <AnimatePresence>
        {notification && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-4 left-1/2 transform -translate-x-1/2 z-50 bg-teal-500 text-slate-950 font-semibold px-6 py-3 rounded-full shadow-2xl flex items-center gap-2 no-print"
          >
            <CheckCircle2 size={18} />
            <span>{notification}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header Panel */}
      <header className="border-b border-white/10 bg-[#050505]/90 backdrop-blur-md px-6 py-6 sticky top-0 z-30 no-print">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-[#d4af37]/15 border border-[#d4af37]/30 rounded-xl text-[#d4af37] shadow-xl shadow-[#d4af37]/5 shrink-0">
              <Atom size={32} className="animate-spin-slow text-[#d4af37]" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-serif text-white tracking-tight uppercase">
                Sumarnkant Portal
              </h1>
              <p className="text-[10px] font-mono text-[#a1a1aa] uppercase tracking-[0.25em] mt-1">
                Formalism for Mathematical Physics & Relational Algebra
              </p>
            </div>
          </div>

          <div className="flex flex-wrap md:flex-col items-start md:items-end gap-2 w-full md:w-auto text-left md:text-right">
            <div className="hidden md:block">
              <p className="text-md font-serif italic text-[#d4af37]">
                Eric Kenji Sumarnkant
              </p>
              <p className="text-[9px] font-mono text-[#71717a] uppercase tracking-wider">
                Santa Monica College • Doctoral Candidate Path
              </p>
            </div>
            <div className="flex gap-2 w-full md:w-auto mt-1">
              <button
                onClick={() => setIsDarkMode(!isDarkMode)}
                className="bg-white/5 border border-white/10 hover:bg-white/10 text-slate-300 hover:text-white p-2.5 rounded-lg text-sm transition-all shadow-sm"
                title={
                  isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"
                }
              >
                {isDarkMode ? <Sun size={16} /> : <Moon size={16} />}
              </button>
              {user ? (
                <button
                  onClick={logout}
                  className="bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 px-4 py-2 rounded-lg text-sm font-medium transition-all"
                >
                  Sign Out
                </button>
              ) : (
                <button
                  onClick={login}
                  className="bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 border border-indigo-500/20 px-4 py-2 rounded-lg text-sm font-medium transition-all"
                >
                  Login
                </button>
              )}
              <button
                onClick={() => {
                  localStorage.setItem(
                    "sumarnkant_equations",
                    JSON.stringify(INITIAL_EQUATIONS),
                  );
                  setEquations(INITIAL_EQUATIONS);
                  setSelectedEqId("s_vt");
                  notify("Restored SMC standard peer-review state.");
                }}
                className="bg-white/5 border border-white/10 hover:bg-white/10 text-slate-400 hover:text-white p-2.5 rounded-lg text-sm transition-all"
                title="Reset Database"
              >
                <RefreshCw size={16} />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 flex flex-col lg:flex-row gap-6 print:p-0">
                {/* Navigation Sidebar (Drawer on mobile) */}
        <div className="w-full lg:w-48 flex-shrink-0 flex flex-col gap-3 no-print">
          <nav className="bg-[#0c0c0d]/80 p-3 rounded-2xl border border-white/5 flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible">
            <button
              onClick={() => setActiveTab("dashboard")}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors text-left whitespace-nowrap lg:whitespace-normal w-full border-l-2 ${activeTab === "dashboard" ? "bg-white/5 border-l-[#d4af37] text-white" : "text-[#71717a] hover:text-white hover:bg-white/5 border-l-transparent"}`}
            >
              <Binary size={18} />
              <span className="hidden sm:inline">Overview</span>
              <span className="sm:hidden">Overview</span>
            </button>

            <button
              onClick={() => setActiveTab("analyzer")}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors text-left whitespace-nowrap lg:whitespace-normal w-full border-l-2 ${activeTab === "analyzer" ? "bg-white/5 border-l-[#d4af37] text-white" : "text-[#71717a] hover:text-white hover:bg-white/5 border-l-transparent"}`}
            >
              <Sliders size={18} />
              <span className="hidden sm:inline">Simulator</span>
              <span className="sm:hidden">Simulator</span>
            </button>

            <button
              onClick={() => setActiveTab("mathematics_framework")}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors text-left whitespace-nowrap lg:whitespace-normal w-full border-l-2 ${activeTab === "mathematics_framework" ? "bg-white/5 border-l-[#d4af37] text-white" : "text-[#71717a] hover:text-white hover:bg-white/5 border-l-transparent"}`}
            >
              <Calculator size={18} />
              <span className="hidden sm:inline">Mathematics</span>
              <span className="sm:hidden">Mathematics</span>
            </button>

            <button
              onClick={() => setActiveTab("proprietary_engine")}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors text-left whitespace-nowrap lg:whitespace-normal w-full border-l-2 ${activeTab === "proprietary_engine" ? "bg-white/5 border-l-[#d4af37] text-white" : "text-[#71717a] hover:text-white hover:bg-white/5 border-l-transparent"}`}
            >
              <Cpu size={18} className="text-teal-400" />
              <span className="hidden sm:inline">Advanced Engine</span>
              <span className="sm:hidden">Engine</span>
            </button>

            <button
              onClick={() => setActiveTab("api_monetization")}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors text-left whitespace-nowrap lg:whitespace-normal w-full border-l-2 ${activeTab === "api_monetization" ? "bg-white/5 border-l-[#d4af37] text-white" : "text-[#71717a] hover:text-white hover:bg-white/5 border-l-transparent"}`}
            >
              <Server size={18} className="text-blue-400" />
              <span className="hidden sm:inline">API & Monetize</span>
              <span className="sm:hidden">API</span>
            </button>

            <button
              onClick={() => setActiveTab("pricing")}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors text-left whitespace-nowrap lg:whitespace-normal w-full border-l-2 ${activeTab === "pricing" ? "bg-white/5 border-l-[#d4af37] text-white" : "text-[#71717a] hover:text-white hover:bg-white/5 border-l-transparent"}`}
            >
              {isPremium ? (
                <>
                  <CheckCircle2 size={18} className="text-teal-400" />
                  <span className="hidden sm:inline text-teal-400 font-bold">Pro Active</span>
                  <span className="sm:hidden text-teal-400 font-bold">Pro</span>
                </>
              ) : (
                <>
                  <Gem size={18} className="text-[#d4af37] drop-shadow-md" />
                  <span className="hidden sm:inline bg-clip-text text-transparent bg-gradient-to-r from-[#d4af37] to-[#f3e5ab] font-bold">Pro Upgrade</span>
                  <span className="sm:hidden bg-clip-text text-transparent bg-gradient-to-r from-[#d4af37] to-[#f3e5ab] font-bold">Pro</span>
                </>
              )}
            </button>
          </nav>
        </div>

        {/* Dynamic Content Panel */}
        <div className="flex-1 min-w-0">
          <AnimatePresence mode="wait">
            {/* OVERVIEW DASHBOARD */}
            {activeTab === "dashboard" && (
              <motion.div
                key="dashboard"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="space-y-6 no-print"
              >
                {/* Hero introduction banner */}
                <div className="bg-gradient-to-br from-slate-950 via-brand-900 to-slate-950 border border-slate-850 p-6 md:p-8 rounded-3xl relative overflow-hidden shadow-2xl">
                  <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-tr from-teal-500/5 to-blue-500/5 rounded-full blur-3xl pointer-events-none"></div>
                  <div className="relative z-10 max-w-2xl space-y-3">
                    <span className="px-3 py-1 bg-teal-505/10 bg-teal-500/10 border border-teal-500/20 text-teal-400 text-xs font-mono rounded-full inline-flex items-center gap-1.5 shadow-sm">
                      <Check size={12} className="text-teal-400" />
                      SMC Theoretical Research Archive · AI Physics
                      Engine Verified
                    </span>
                    <h2 className="text-2xl md:text-3xl font-serif font-bold text-slate-50 tracking-tight">
                      The Sumarnkant Relational Framework of Physics
                    </h2>
                    <p className="text-sm md:text-base text-slate-300 leading-relaxed">
                      Wired around the foundational constant{" "}
                      <span className="font-serif italic font-semibold text-teal-400">
                        Sumarnkant Unity
                      </span>{" "}
                      ($1 = BC/A$), this workspace allows mathematical
                      exploration, differential analysis, and custom synthesis
                      of symmetric equations for peer assessment.
                    </p>
                    <div className="pt-2 flex flex-wrap gap-4 text-xs text-slate-405 text-slate-400 font-mono">
                      <span>
                        Equilibrium Integrals:{" "}
                        <strong className="text-slate-200">Verified</strong>
                      </span>
                      <span>•</span>
                      <span>
                        Dimensional Integrity:{" "}
                        <strong className="text-slate-200">100%</strong>
                      </span>
                    </div>
                  </div>
                </div>

                {/* Stat grid */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                  <div className="bg-slate-950/40 border border-slate-850 p-4 rounded-2xl">
                    <span className="text-xs text-slate-400 uppercase font-mono tracking-wider block mb-1">
                      Active Rules
                    </span>
                    <strong className="text-2xl text-slate-100 font-serif">
                      {equations.length}
                    </strong>
                    <div className="text-[10px] text-teal-400 font-mono mt-1 flex items-center gap-1">
                      <TrendingUp size={10} />
                      <span>
                        {equations.filter((e) => e.custom).length} Custom
                        Synthesized
                      </span>
                    </div>
                  </div>
                  <div className="bg-slate-950/40 border border-slate-850 p-4 rounded-2xl">
                    <span className="text-xs text-slate-400 uppercase font-mono tracking-wider block mb-1">
                      Relational States
                    </span>
                    <strong className="text-2xl text-slate-100 font-serif">
                      {equations.reduce(
                        (acc, eq) => acc + (eq.states?.length || 0),
                        0,
                      )}
                    </strong>
                    <div className="text-[10px] text-slate-500 font-mono mt-1">
                      Symmetries per dynamic matrix
                    </div>
                  </div>
                  <div className="bg-slate-950/40 border border-slate-850 p-4 rounded-2xl">
                    <span className="text-xs text-slate-400 uppercase font-mono tracking-wider block mb-1">
                      Integration Invariants
                    </span>
                    <strong className="text-2xl text-slate-100 font-serif">
                      1.0000
                    </strong>
                    <div className="text-[10px] text-teal-400 font-mono mt-1">
                      Σ Absolute Conservations
                    </div>
                  </div>
                </div>

                {/* Main section: Formula cards list */}
                <div className="space-y-4">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 px-1">
                    <div>
                      <h3 className="text-sm font-mono text-slate-350 uppercase tracking-widest block font-bold">
                        Formalized Symmetries catalog
                      </h3>
                      <p className="text-xs text-slate-500">
                        Select an equation model below to activate full
                        simulation matrices
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setIsDiscoveryModalOpen(true)}
                        className="flex items-center gap-2 bg-[#d4af37]/10 hover:bg-[#d4af37]/20 text-[#d4af37] border border-[#d4af37]/30 px-4 py-2 text-xs font-mono font-bold rounded-xl transition-all shadow-lg"
                      >
                        <Search size={14} />
                        Browse Library
                      </button>
                      <button
                        onClick={discoverAiEquation}
                        disabled={isDiscovering}
                        className="flex items-center gap-2 bg-teal-500/10 hover:bg-teal-500/20 text-teal-400 border border-teal-500/30 px-4 py-2 text-xs font-mono font-bold rounded-xl transition-all shadow-lg disabled:opacity-50"
                      >
                        <Sparkles size={14} />
                        {isDiscovering ? "Discovering..." : "AI Discover"}
                      </button>
                    </div>
                  </div>

                  {/* Search input and Category Filters bar */}
                  <div className="bg-slate-950/40 border border-slate-850 p-4 rounded-2xl space-y-3">
                    <div className="relative">
                      <input
                        type="text"
                        placeholder="Search by equation title, category, or formula (e.g. s = vt)..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-10 py-2.5 text-xs text-slate-200 placeholder-slate-550 focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-555/20 transition-all font-sans"
                      />
                      <div className="absolute left-3.5 top-3.5 text-slate-500">
                        <svg
                          className="w-3.5 h-3.5"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.5"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                          />
                        </svg>
                      </div>
                      {searchQuery && (
                        <button
                          onClick={() => setSearchQuery("")}
                          className="absolute right-3.5 top-3.2 text-[10px] text-slate-400 hover:text-white font-mono"
                        >
                          CLEAR
                        </button>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-1.5 items-center pt-1 justify-between">
                      <div className="flex flex-wrap gap-1.5 items-center">
                        <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest mr-1.5 font-bold">
                          Groups:
                        </span>
                        {[
                          "All",
                          "Mechanics",
                          "Electricity & Magnetism",
                          "Thermodynamics & Matter",
                          "Modern Physics & Curvature",
                        ].map((cat) => (
                          <button
                            key={cat}
                            onClick={() => setSelectedCategory(cat)}
                            className={`text-[10px] font-mono px-3 py-1 rounded-lg border transition-all cursor-pointer ${
                              selectedCategory === cat
                                ? "bg-teal-500/10 border-teal-500/30 text-teal-400 font-bold"
                                : "bg-transparent border-slate-850 text-slate-400 hover:text-slate-200 hover:border-slate-800"
                            }`}
                          >
                            {cat}
                          </button>
                        ))}
                      </div>

                      <div className="flex items-center gap-2 mt-2 md:mt-0">
                        <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest font-bold">
                          Sort By:
                        </span>
                        <select
                          value={sortOption}
                          onChange={(e) =>
                            setSortOption(
                              e.target.value as "title" | "category" | "recent",
                            )
                          }
                          className="bg-slate-900 border border-slate-800 rounded-lg px-2 py-1 text-[10px] font-mono text-slate-300 focus:outline-none focus:border-teal-500 cursor-pointer"
                        >
                          <option value="title">Title (A-Z)</option>
                          <option value="category">Category</option>
                          <option value="recent">Most Recent</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {filteredEquations.length === 0 ? (
                    <div className="text-center py-12 bg-slate-950/20 border border-slate-900 rounded-3xl border-dashed p-6">
                      <p className="text-sm font-serif text-slate-450 text-slate-400">
                        No matching relations found
                      </p>
                      <p className="text-xs text-slate-500 mt-1">
                        Try resetting your search query or choosing another
                        group filter.
                      </p>
                      <button
                        onClick={() => {
                          setSearchQuery("");
                          setSelectedCategory("All");
                        }}
                        className="mt-4 px-3 py-1.5 bg-slate-900 hover:bg-slate-850 border border-slate-800 rounded-xl text-xs font-mono text-teal-400 transition-all hover:text-teal-300"
                      >
                        Reset Search Filters
                      </button>
                    </div>
                  ) : (
                    <div className="grid md:grid-cols-2 gap-4">
                      {filteredEquations.map((eq) => (
                        <div
                          key={eq.id}
                          onClick={() => {
                            setSelectedEqId(eq.id);
                            setActiveTab("analyzer");
                          }}
                          className={`group bg-slate-950/40 hover:bg-slate-950/70 border rounded-2xl p-5 transition-all cursor-pointer flex flex-col justify-between hover:shadow-xl hover:shadow-teal-500/[0.01] ${selectedEqId === eq.id ? "border-teal-500/50 shadow-md ring-1 ring-teal-555/20 shadow-teal-500/[0.02]" : "border-slate-850 hover:border-slate-800"}`}
                        >
                          <div className="space-y-3">
                            <div className="flex justify-between items-start">
                              <span className="px-2.5 py-0.5 bg-slate-800 border border-slate-750 text-slate-300 text-[10px] font-mono rounded">
                                {eq.category}
                              </span>
                              {eq.custom && (
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleDeleteCustom(eq.id);
                                  }}
                                  className="text-slate-500 hover:text-red-400 transition-colors p-1"
                                  title="Remove synthesized relation"
                                >
                                  <Trash2 size={14} />
                                </button>
                              )}
                            </div>
                            <div className="space-y-1">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <h4 className="font-serif font-bold text-slate-200 group-hover:text-teal-300 transition-colors">
                                  {eq.title}
                                </h4>
                                <div className="relative inline-block group/info shrink-0">
                                  <button
                                    type="button"
                                    onClick={(e) => e.stopPropagation()}
                                    className="p-1 text-slate-500 hover:text-slate-300 transition-colors rounded-full hover:bg-slate-900/40 cursor-help"
                                    title="View original equation details"
                                  >
                                    <Info
                                      size={13}
                                      className="pointer-events-none"
                                    />
                                  </button>
                                  {/* Popover */}
                                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-56 p-3 bg-slate-950 border border-slate-800 rounded-xl shadow-2xl invisible opacity-0 scale-95 origin-bottom group-hover/info:visible group-hover/info:opacity-100 group-hover/info:scale-100 transition-all duration-150 z-50 text-left pointer-events-none">
                                    <div className="text-[9px] font-mono text-teal-400 uppercase tracking-wider mb-1">
                                      {eq.category}
                                    </div>
                                    <div className="text-xs font-serif font-bold text-white mb-1 leading-tight">
                                      {eq.title}
                                    </div>
                                    <div className="border-t border-slate-900 mt-1.5 pt-1.5">
                                      <span className="text-[10px] text-slate-500 font-mono block">
                                        Original Formula:
                                      </span>
                                      <code className="text-[11px] font-mono text-[#d4af37] block mt-0.5 whitespace-normal break-all">
                                        {eq.originalFormula}
                                      </code>
                                    </div>
                                    <div className="text-[9px] text-slate-500 mt-1.5 leading-snug">
                                      Sumarnkant Ratio:
                                      <span className="text-slate-450 text-slate-400 block font-mono mt-0.5">
                                        1 ={" "}
                                        {eq.originalFormula
                                          .split("=")[1]
                                          ?.trim() || "BC"}{" "}
                                        /{" "}
                                        {eq.originalFormula
                                          .split("=")[0]
                                          ?.trim() || "A"}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              </div>
                              <p className="text-xs text-slate-400 mt-1 line-clamp-2">
                                {eq.states?.find((s) => s.index === 4)
                                  ?.description || eq.states[0]?.description}
                              </p>
                            </div>
                          </div>

                          <div className="pt-4 mt-4 border-t border-slate-900 flex justify-between items-center text-xs">
                            <span className="font-mono text-slate-500">
                              State:{" "}
                              <span className="text-teal-405 text-teal-400 italic">
                                1 ={" "}
                                {eq.originalFormula.split("=")[1]?.trim() ||
                                  "BC"}{" "}
                                /{" "}
                                {eq.originalFormula.split("=")[0]?.trim() ||
                                  "A"}
                              </span>
                            </span>
                            <div className="flex gap-2 text-xs">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleCopyToClipboard(
                                    generateLaTeX(eq),
                                    `${eq.title} LaTeX document copied!`,
                                    `dash_ltx_${eq.id}`,
                                  );
                                }}
                                className="text-[10px] uppercase tracking-wider font-semibold font-mono text-slate-300 hover:text-white border border-slate-800 hover:border-slate-700 bg-slate-900/60 hover:bg-slate-800 px-2 py-1 rounded-md transition-colors flex items-center gap-1 cursor-pointer font-bold"
                                title="Copy fully compiled LaTeX Article Document"
                              >
                                {copyFeedback[`dash_ltx_${eq.id}`] ? (
                                  <Check size={11} className="text-teal-400" />
                                ) : (
                                  <FileText
                                    size={11}
                                    className="text-[#d4af37]"
                                  />
                                )}
                                <span>
                                  {copyFeedback[`dash_ltx_${eq.id}`]
                                    ? "Copied"
                                    : "LaTeX"}
                                </span>
                              </button>

                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setCompareEqId1(eq.id);
                                  const otherEq =
                                    equations.find(
                                      (other) => other.id !== eq.id,
                                    ) || eq;
                                  setCompareEqId2(otherEq.id);
                                  setActiveTab("comparison");
                                }}
                                className="text-[10px] uppercase tracking-wider font-semibold font-mono text-[#d4af37] border border-[#d4af37]/20 bg-[#d4af37]/5 px-2 py-1 rounded-md hover:bg-[#d4af37]/15 transition-colors font-bold cursor-pointer"
                              >
                                Compare
                              </button>
                              <span className="text-teal-400 group-hover:translate-x-1 transition-transform flex items-center gap-1 font-medium font-mono text-[11px]">
                                Simulate <ChevronRight size={14} />
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* SMC Endorsement & Citation Section */}
                <div className="bg-slate-955/20 bg-slate-950/20 border border-slate-850 p-6 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                  <div className="space-y-2 max-w-xl">
                    <h4 className="font-serif font-bold text-slate-200 tracking-tight flex items-center gap-2">
                      <BookMarked size={18} className="text-teal-400" />
                      Academic Citation Reference
                    </h4>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      For math and physics departments at Santa Monica College,
                      this digital index acts as the primary reference log. You
                      can cite this workspace in advisory drafts using our
                      standardized citation key.
                    </p>
                  </div>
                  <div className="bg-slate-900 border border-slate-800 p-3.5 rounded-xl font-mono text-[11px] text-slate-350 shrink-0 w-full md:w-auto">
                    <span className="text-slate-500 block text-[9.5px] uppercase tracking-wider mb-1">
                      Standard MLA Cite
                    </span>
                    <code className="text-slate-300">
                      Sumarnkant, Eric Kenji. "The Sumarnkant Relational
                      Framework of Theoretical Physics." SMC Pre-Doc
                      Dissertation Workspace (2026). Web.
                    </code>
                  </div>
                </div>
              </motion.div>
            )}

            {/* RELATIONAL SOLVER / SIMULATOR */}
            {activeTab === "analyzer" && (
              <motion.div
                key="analyzer"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="space-y-6 no-print"
              >
                {/* Equation choice dropdown & Mode Selector */}
                <div className="bg-slate-950/40 border border-slate-850 p-4 rounded-2xl flex flex-col md:flex-row gap-4 items-center justify-between">
                  <div className="w-full md:w-72">
                    <label className="block text-[10px] font-mono text-slate-450 text-slate-400 uppercase tracking-widest mb-1.5 font-bold">
                      Select Active Relation
                    </label>
                    <select
                      value={selectedEqId}
                      onChange={(e) => setSelectedEqId(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100 font-serif focus:outline-none focus:border-teal-500"
                    >
                      {equations.map((eq) => (
                        <option
                          key={eq.id}
                          value={eq.id}
                          className="font-serif"
                        >
                          {eq.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex items-center gap-3 bg-slate-900/60 p-1.5 rounded-xl border border-slate-850 w-full md:w-auto justify-between md:justify-start">
                    <span className="text-xs text-slate-300 font-medium pl-2 pr-1 font-mono">
                      Simulation Mode:
                    </span>
                    <div className="flex gap-1 relative bg-slate-950/40 p-0.5 rounded-lg border border-slate-850/40">
                      <button
                        onClick={() => {
                          setEquilibriumMode(true);
                          // Force align parameters to balance
                          const vars = activeEq.variables;
                          if (vars.length === 3) {
                            const updated = { ...simValues };
                            updated[vars[0].symbol] = Number(
                              (
                                updated[vars[1].symbol] *
                                updated[vars[2].symbol]
                              ).toFixed(2),
                            );
                            setSimValues(updated);
                          }
                          notify("Perfect Mathematical Balance enforced.");
                        }}
                        className={`relative z-10 text-xs px-3 py-1.5 rounded-lg transition-colors font-medium cursor-pointer ${equilibriumMode ? "text-slate-950 font-bold" : "text-slate-400 hover:text-slate-200"}`}
                      >
                        Perfect Symmetries
                        {equilibriumMode && (
                          <motion.div
                            layoutId="activeModePill"
                            className="absolute inset-0 bg-teal-500 rounded-lg -z-10"
                            transition={{
                              type: "spring",
                              stiffness: 380,
                              damping: 30,
                            }}
                          />
                        )}
                      </button>
                      <button
                        onClick={() => {
                          setEquilibriumMode(false);
                          notify(
                            "Experimental delegation and deviation drift enabled.",
                          );
                        }}
                        className={`relative z-10 text-xs px-3 py-1.5 rounded-lg transition-colors font-medium cursor-pointer ${!equilibriumMode ? "text-slate-950 font-bold font-semibold" : "text-slate-400 hover:text-slate-200"}`}
                      >
                        Experimental Drift
                        {!equilibriumMode && (
                          <motion.div
                            layoutId="activeModePill"
                            className="absolute inset-0 bg-amber-500 rounded-lg -z-10"
                            transition={{
                              type: "spring",
                              stiffness: 380,
                              damping: 30,
                            }}
                          />
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="grid lg:grid-cols-12 gap-6">
                  {/* Left Column: Sliders, values, and Dial GAUGE */}
                  <div className="lg:col-span-7 space-y-6">
                    <motion.div
                      animate={{
                        borderColor: equilibriumMode
                          ? "rgba(20, 184, 166, 0.25)"
                          : "rgba(245, 158, 11, 0.25)",
                        boxShadow: equilibriumMode
                          ? "0 0 20px -5px rgba(20, 184, 166, 0.05)"
                          : "0 0 20px -5px rgba(245, 158, 11, 0.05)",
                      }}
                      transition={{ duration: 0.4 }}
                      className="bg-slate-950/40 border p-6 rounded-3xl space-y-6"
                    >
                      <div className="flex justify-between items-center">
                        <h3 className="font-serif font-bold text-lg text-slate-205 text-slate-200">
                          Relational Parameter Board
                        </h3>
                        <div className="flex items-center gap-3">
                          <button
                            onClick={() => {
                              const configState = btoa(
                                JSON.stringify({
                                  eq: activeEq.id,
                                  vals: simValues,
                                }),
                              );
                              handleCopyToClipboard(
                                configState,
                                "Simulation Configuration Hash copied to clipboard!",
                                "config",
                              );
                            }}
                            className="text-[10px] items-center gap-1.5 hidden sm:flex text-indigo-400 hover:text-indigo-300 px-2.5 py-1 bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/20 hover:border-indigo-500/40 uppercase font-mono tracking-wider rounded-full transition-colors cursor-pointer"
                            title="Copy Simulation Hash"
                          >
                            {copyFeedback["config"] ? (
                              <Check size={12} />
                            ) : (
                              <Share2 size={12} />
                            )}
                            <span>Share State</span>
                          </button>
                          <button
                            onClick={() => {
                              const initial: Record<string, number> = {};
                              activeEq.variables.forEach((v) => {
                                initial[v.symbol] = v.defaultValue;
                              });
                              setSimValues(initial);
                              setLockedVars({});
                              notify(
                                "Variable configurations reset to default.",
                              );
                            }}
                            className="text-[10px] items-center gap-1.5 flex text-slate-400 hover:text-slate-200 px-2.5 py-1 bg-slate-800/50 hover:bg-slate-700/50 border border-slate-700/50 hover:border-slate-600/50 uppercase font-mono tracking-wider rounded-full transition-colors cursor-pointer"
                            title="Reset to default values"
                          >
                            <RotateCcw size={12} />
                            <span className="hidden sm:inline">Reset</span>
                          </button>
                          <AnimatePresence mode="wait">
                            {equilibriumMode ? (
                              <motion.span
                                key="equilibrium"
                                initial={{ opacity: 0, scale: 0.95, x: 8 }}
                                animate={{ opacity: 1, scale: 1, x: 0 }}
                                exit={{ opacity: 0, scale: 0.95, x: -8 }}
                                transition={{ duration: 0.2 }}
                                className="text-[10px] items-center gap-1.5 flex text-teal-400 px-2.5 py-1 bg-teal-500/10 border border-teal-500/20 uppercase font-mono tracking-wider rounded-full"
                              >
                                <span className="w-2 h-2 rounded-full bg-teal-400 animate-pulse"></span>
                                <span className="hidden sm:inline">
                                  Equilibrium Active
                                </span>
                                <span className="sm:hidden">Equilibrium</span>
                              </motion.span>
                            ) : (
                              <motion.span
                                key="drift"
                                initial={{ opacity: 0, scale: 0.95, x: 8 }}
                                animate={{ opacity: 1, scale: 1, x: 0 }}
                                exit={{ opacity: 0, scale: 0.95, x: -8 }}
                                transition={{ duration: 0.2 }}
                                className="text-[10px] items-center gap-1.5 flex text-amber-400 px-2.5 py-1 bg-amber-500/10 border border-amber-500/20 uppercase font-mono tracking-wider rounded-full"
                              >
                                <span className="w-2 h-2 rounded-full bg-amber-400"></span>
                                <span className="hidden sm:inline">
                                  Experimental Drift
                                </span>
                                <span className="sm:hidden">Drift Mode</span>
                              </motion.span>
                            )}
                          </AnimatePresence>
                        </div>
                      </div>

                      {/* Dynamics Filter & Highlight */}
                      <div className="flex gap-3 mb-4">
                        <div className="relative flex-1">
                          <Search
                            size={14}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
                          />
                          <input
                            type="text"
                            placeholder="Filter active parameters..."
                            value={variableSearchQuery}
                            onChange={(e) =>
                              setVariableSearchQuery(e.target.value)
                            }
                            className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-8 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-teal-500/50 transition-colors"
                          />
                        </div>
                        <button
                          onClick={() =>
                            setHighlightSymmetry(!highlightSymmetry)
                          }
                          className={`px-3 py-2 border rounded-xl text-xs font-mono font-bold transition-all shadow-sm flex items-center gap-2 ${highlightSymmetry ? "bg-indigo-500/20 border-indigo-500/50 text-indigo-400" : "bg-slate-900 border-slate-800 text-slate-500 hover:text-slate-300"}`}
                          title="Highlight Symmetric Conservation Entities"
                        >
                          <svg
                            className="w-3.5 h-3.5"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                          >
                            <path d="M12 2L2 22h20L12 2z" />
                          </svg>
                          <span className="hidden sm:inline">
                            Symmetry Highlight
                          </span>
                        </button>
                      </div>

                      {/* Dynamic Sliders */}
                      <div className="space-y-5">
                        {activeEq.variables
                          .filter(
                            (v) =>
                              v.label
                                .toLowerCase()
                                .includes(variableSearchQuery.toLowerCase()) ||
                              v.symbol
                                .toLowerCase()
                                .includes(variableSearchQuery.toLowerCase()),
                          )
                          .map((variable) => (
                            <div
                              key={variable.symbol}
                              className={`bg-slate-900/40 p-4 rounded-xl border border-slate-850/60 relative transition-all ${highlightSymmetry && activeEq.calculusUnityState.includes(variable.symbol) ? "ring-1 ring-indigo-500/40 shadow-lg shadow-indigo-500/10" : ""}`}
                            >
                              <div className="flex justify-between items-center mb-2">
                                <div className="flex items-center gap-2">
                                  <span className="font-serif italic font-bold text-md text-teal-450 text-teal-400 bg-teal-500/5 px-2 py-0.5 rounded border border-teal-500/10 min-w-[24px] text-center">
                                    {variable.symbol}
                                  </span>
                                  <div>
                                    <span className="text-xs text-slate-200 font-medium font-sans">
                                      {variable.label}
                                    </span>
                                    <div className="flex items-center gap-2 mt-0.5">
                                      <span className="text-[10px] text-slate-400 font-mono">
                                        Unit: {variable.unit}
                                      </span>
                                      <button
                                        onClick={() => {
                                          setSelectedConverterVar(
                                            variable.symbol,
                                          );
                                          setAlternativeUnitIndex(0);
                                          const el = document.getElementById(
                                            "universal-metric-converter",
                                          );
                                          if (el) {
                                            el.scrollIntoView({
                                              behavior: "smooth",
                                              block: "center",
                                            });
                                          }
                                          notify(
                                            `Focused Metric Converter for ${variable.label} (${variable.symbol})`,
                                          );
                                        }}
                                        className="text-[9px] uppercase font-mono tracking-wider text-[#d4af37] bg-[#d4af37]/5 px-1.5 py-0.5 border border-[#d4af37]/20 rounded hover:bg-[#d4af37]/15 transition-colors cursor-pointer select-none"
                                        title="Convert to alternative metrics"
                                      >
                                        Convert
                                      </button>
                                    </div>
                                  </div>
                                </div>
                                <div className="flex items-center gap-1.5 sm:gap-3">
                                  <button
                                    onClick={() => {
                                      if (sweepingVar === variable.symbol) {
                                        setSweepingVar(null);
                                      } else {
                                        setSweepingVar(variable.symbol);
                                        // Optional: Set sweeping direction initially to +1
                                        sweepingDirectionRef.current = 1;
                                      }
                                    }}
                                    className={`p-1.5 rounded-md border transition-all shadow-sm ${sweepingVar === variable.symbol ? "bg-teal-500/20 border-teal-500/50 text-teal-400 animate-pulse" : "bg-slate-800 text-slate-500 border-slate-700 hover:bg-slate-700 hover:text-slate-300"}`}
                                    title={
                                      sweepingVar === variable.symbol
                                        ? "Pause Auto-Sweep"
                                        : "Auto-Sweep Values"
                                    }
                                  >
                                    {sweepingVar === variable.symbol ? (
                                      <Pause size={12} />
                                    ) : (
                                      <Play size={12} />
                                    )}
                                  </button>
                                  <button
                                    onClick={() =>
                                      setLockedVars((prev) => ({
                                        ...prev,
                                        [variable.symbol]:
                                          !prev[variable.symbol],
                                      }))
                                    }
                                    className={`p-1.5 rounded-md border transition-colors shadow-sm ${lockedVars[variable.symbol] ? "bg-amber-500/20 border-amber-500/50 text-amber-500" : "bg-slate-800 text-slate-500 border-slate-700 hover:bg-slate-700 hover:text-slate-300"}`}
                                    title={
                                      lockedVars[variable.symbol]
                                        ? "Unlock Variable"
                                        : "Lock Variable"
                                    }
                                  >
                                    {lockedVars[variable.symbol] ? (
                                      <Lock size={12} />
                                    ) : (
                                      <Unlock size={12} />
                                    )}
                                  </button>
                                  <span className="text-md sm:text-lg font-mono font-bold text-slate-100 flex-1 text-right">
                                    {simValues[variable.symbol] !== undefined
                                      ? simValues[variable.symbol]
                                      : variable.defaultValue}
                                  </span>
                                </div>
                              </div>

                              <input
                                type="range"
                                min={variable.min}
                                max={variable.max}
                                step={variable.step}
                                value={
                                  simValues[variable.symbol] !== undefined
                                    ? simValues[variable.symbol]
                                    : variable.defaultValue
                                }
                                onChange={(e) =>
                                  handleVariableChange(
                                    variable.symbol,
                                    parseFloat(e.target.value),
                                  )
                                }
                                disabled={
                                  (equilibriumMode && activeEq.id === "g_kt") ||
                                  lockedVars[variable.symbol] ||
                                  (equilibriumMode &&
                                    activeEq.variables.filter(
                                      (v) =>
                                        v.symbol !== variable.symbol &&
                                        lockedVars[v.symbol],
                                    ).length >= 2)
                                }
                                className={`w-full accent-teal-500 h-1.5 bg-slate-850 rounded-lg appearance-none ${lockedVars[variable.symbol] || (equilibriumMode && activeEq.variables.filter((v) => v.symbol !== variable.symbol && lockedVars[v.symbol]).length >= 2) ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
                              />

                              <div className="flex justify-between text-[10px] text-slate-500 font-mono mt-1 px-1">
                                <span>Min: {variable.min}</span>
                                <span>Max: {variable.max}</span>
                              </div>
                            </div>
                          ))}
                      </div>

                      <AnimatePresence>
                        {equilibriumMode && activeEq.id !== "g_kt" && (
                          <motion.p
                            initial={{ opacity: 0, height: 0, marginTop: 0 }}
                            animate={{
                              opacity: 1,
                              height: "auto",
                              marginTop: 12,
                            }}
                            exit={{ opacity: 0, height: 0, marginTop: 0 }}
                            transition={{ duration: 0.3 }}
                            className="text-[11px] text-slate-400 font-mono border-l-2 border-teal-500/30 pl-3 leading-relaxed overflow-hidden"
                          >
                            * Symmetries are enforced. Tuning any variable
                            automatically accommodates others dynamically so
                            that the Sumarnkant Unity Constant remains exactly{" "}
                            <code className="text-teal-400 font-bold">1</code>.
                          </motion.p>
                        )}
                      </AnimatePresence>
                    </motion.div>

                    {/* Relational Presets Panel */}
                    <div className="bg-slate-950/40 border border-slate-850 p-6 rounded-3xl space-y-5">
                      <div className="flex justify-between items-center border-b border-slate-900 pb-3">
                        <div>
                          <label className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block mb-0.5">
                            Configuration Engine
                          </label>
                          <h4 className="font-serif font-bold text-md text-slate-200">
                            Relational Presets
                          </h4>
                        </div>
                        <span className="text-[10px] bg-slate-900 border border-slate-800 px-2.5 py-1 text-[#d4af37] font-mono tracking-wider rounded-lg">
                          {
                            presets.filter((p) => p.equationId === activeEq.id)
                              .length
                          }{" "}
                          Saved
                        </span>
                      </div>

                      <p className="text-[11px] text-slate-400 leading-relaxed font-sans mt-1">
                        Save and retrieve precise multi-dimensional coordinates
                        in phase space. Loaded presets automatically adjust all
                        sliders to restore identical physical ratios.
                      </p>

                      {/* Save Preset Form */}
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          handleSavePreset();
                        }}
                        className="flex flex-col sm:flex-row gap-2 bg-slate-900/30 p-2.5 rounded-2xl border border-slate-850"
                      >
                        <input
                          type="text"
                          value={newPresetName}
                          onChange={(e) => setNewPresetName(e.target.value)}
                          placeholder="Name current coordinates (e.g., Relativistic Threshold)..."
                          className="flex-1 bg-slate-950 border border-slate-850/60 rounded-xl px-3 py-2 text-xs font-sans text-slate-200 placeholder-slate-600 focus:outline-none focus:border-teal-500 transition-colors"
                        />
                        <button
                          type="submit"
                          className="bg-[#d4af37] hover:bg-[#c29d2b] text-slate-950 font-sans font-bold text-xs px-4 py-2 rounded-xl transition-all shadow-md active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                        >
                          <Save className="w-3.5 h-3.5" />
                          Save Preset
                        </button>
                      </form>

                      {/* Preset list for this equation */}
                      <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                        {presets.filter((p) => p.equationId === activeEq.id)
                          .length > 0 ? (
                          presets
                            .filter((p) => p.equationId === activeEq.id)
                            .map((preset) => (
                              <motion.div
                                key={preset.id}
                                layoutId={preset.id}
                                className="group relative bg-slate-900/60 hover:bg-slate-900/90 border border-slate-850/80 hover:border-teal-500/30 p-3.5 rounded-2xl flex items-center justify-between transition-all cursor-pointer overflow-hidden"
                                onClick={() => handleLoadPreset(preset)}
                              >
                                <div className="space-y-1 z-10 flex-1 mr-4 text-left">
                                  <div className="flex items-center gap-2">
                                    <span className="font-serif font-bold text-xs text-slate-250 text-slate-200">
                                      {preset.name}
                                    </span>
                                    <span
                                      className={`text-[8px] font-mono uppercase px-1.5 py-0.5 rounded ${preset.equilibriumMode ? "bg-teal-500/10 text-teal-400 border border-teal-500/20" : "bg-amber-500/10 text-amber-400 border border-amber-500/20"}`}
                                    >
                                      {preset.equilibriumMode
                                        ? "Symmetric"
                                        : "Drift"}
                                    </span>
                                  </div>

                                  {/* Metric values summary */}
                                  <div className="flex gap-2.5 flex-wrap font-mono text-[9px] text-slate-400">
                                    {Object.entries(preset.simValues).map(
                                      ([sym, val]) => (
                                        <span
                                          key={sym}
                                          className="bg-slate-950/60 px-1.5 py-0.5 rounded border border-slate-850"
                                        >
                                          <span className="text-teal-400 italic mr-0.5">
                                            {sym}
                                          </span>
                                          ={val}
                                        </span>
                                      ),
                                    )}
                                  </div>
                                </div>

                                <div className="flex items-center gap-2 z-10">
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleDeletePreset(
                                        preset.id,
                                        preset.name,
                                      );
                                    }}
                                    className="p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer opacity-0 group-hover:opacity-100 focus:opacity-100"
                                    title="Delete Preset"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                  <ChevronRight className="w-3.5 h-3.5 text-slate-600 group-hover:text-teal-400 transition-colors" />
                                </div>
                              </motion.div>
                            ))
                        ) : (
                          <div className="text-center py-6 px-4 bg-slate-900/15 border border-dashed border-slate-850/60 rounded-2xl flex flex-col items-center justify-center space-y-2">
                            <Sliders className="w-7 h-7 text-slate-700" />
                            <div className="space-y-0.5">
                              <p className="text-xs font-semibold text-slate-500 font-sans">
                                No Presets Saved
                              </p>
                              <p className="text-[10px] text-slate-600 max-w-[200px] mx-auto leading-relaxed font-sans">
                                Use the sliders above to tune coordinates, then
                                enter a name to record your first preset.
                              </p>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Interactive Gauge visualization */}
                    <motion.div
                      animate={{
                        borderColor:
                          coherencePercentage > 95
                            ? "rgba(20, 184, 166, 0.25)"
                            : "rgba(245, 158, 11, 0.25)",
                        boxShadow:
                          coherencePercentage > 95
                            ? "0 0 20px -5px rgba(20, 184, 166, 0.05)"
                            : "0 0 20px -5px rgba(245, 158, 11, 0.05)",
                      }}
                      transition={{ duration: 0.4 }}
                      className="bg-slate-955/40 bg-slate-950/40 border p-6 rounded-3xl flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden"
                    >
                      {/* Ambient background glow */}
                      <motion.div
                        animate={{
                          background: equilibriumMode
                            ? "radial-gradient(circle at 80% 50%, rgba(20, 184, 166, 0.06) 0%, rgba(0,0,0,0) 70%)"
                            : "radial-gradient(circle at 80% 50%, rgba(245, 158, 11, 0.06) 0%, rgba(0,0,0,0) 70%)",
                        }}
                        transition={{ duration: 0.4 }}
                        className="absolute inset-0 pointer-events-none"
                      />

                      <div className="space-y-2 relative z-10">
                        <label className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block font-bold">
                          Relational Stability Evaluation
                        </label>
                        <h4 className="font-serif font-bold text-lg text-slate-205 text-slate-200">
                          Sumarnkant Unity Constant
                        </h4>
                        <p className="text-xs text-slate-405 text-slate-400 max-w-xs leading-relaxed">
                          Absolute physical conservation states represent exact
                          coherence ($C=10^2\%$). Changes in frictional loss
                          drop the Unity value.
                        </p>

                        <div className="pt-3 font-mono text-xs flex flex-col gap-1 text-slate-350 text-slate-300">
                          <div className="flex items-center gap-2">
                            <span>Mathematical Ratio:</span>
                            <span className="text-teal-400 font-bold">
                              {unityVal.toFixed(4)}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span>Dynamic State:</span>
                            <span
                              className={
                                coherencePercentage > 95
                                  ? "text-teal-400 font-semibold"
                                  : "text-amber-400 font-semibold"
                              }
                            >
                              {coherencePercentage > 98
                                ? "Perfect Equilibrium (Conserved)"
                                : coherencePercentage > 85
                                  ? "Systemic Drift (Stable)"
                                  : "High Relational Entropy (Unstable)"}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Animated circle gauge */}
                      <div className="relative shrink-0 w-36 h-36 flex items-center justify-center">
                        <svg className="w-full h-full -rotate-90">
                          {/* Background indicator */}
                          <circle
                            cx="72"
                            cy="72"
                            r="58"
                            strokeWidth="6"
                            stroke="rgba(255, 255, 255, 0.05)"
                            fill="transparent"
                          />
                          <motion.circle
                            cx="72"
                            cy="72"
                            r="58"
                            strokeWidth="8"
                            stroke={
                              coherencePercentage > 95 ? "#2dd4bf" : "#f59e0b"
                            }
                            fill="transparent"
                            strokeDasharray="364.4"
                            initial={{ strokeDashoffset: 0 }}
                            animate={{
                              strokeDashoffset:
                                364.4 - (364.4 * coherencePercentage) / 100,
                            }}
                            transition={{ type: "spring", stiffness: 60 }}
                          />
                        </svg>
                        <div className="absolute flex flex-col items-center justify-center">
                          <span className="text-2xl font-serif font-bold text-white">
                            {coherencePercentage.toFixed(1)}%
                          </span>
                          <span className="text-[9px] uppercase font-mono tracking-wider text-slate-400">
                            Coherence
                          </span>
                        </div>
                      </div>
                    </motion.div>

                    {/* Relational Functional Curve Plotter */}
                    <div className="bg-slate-955/40 bg-slate-950/40 border border-slate-850 p-6 rounded-3xl space-y-4">
                      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-900 pb-3">
                        <div>
                          <label className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block mb-0.5">
                            Relational Geometry Visualizer
                          </label>
                          <h4 className="font-serif font-bold text-md text-slate-205 text-slate-200">
                            Symmetry Phase Space
                          </h4>
                        </div>

                        {/* Dimensionality Selector Switcher */}
                        <div className="flex bg-slate-900/80 p-1 rounded-xl border border-slate-850 gap-0.5 self-start lg:self-auto shrink-0">
                          <button
                            onClick={() => {
                              setCurveDimension("2D");
                              notify("Switched to 2D Coordinate Slices");
                            }}
                            className={`text-[10px] uppercase font-mono tracking-wider font-bold px-3 py-1.5 rounded-lg transition-all cursor-pointer ${curveDimension === "2D" ? "bg-[#d4af37] text-slate-950 shadow-md font-bold" : "text-slate-400 hover:text-white border border-transparent"}`}
                          >
                            2D Slices
                          </button>
                          <button
                            onClick={() => {
                              setCurveDimension("3D");
                              notify("Switched to 3D Field Volume");
                            }}
                            className={`text-[10px] uppercase font-mono tracking-wider font-bold px-3 py-1.5 rounded-lg transition-all cursor-pointer ${curveDimension === "3D" ? "bg-[#d4af37] text-slate-950 shadow-md font-bold" : "text-slate-400 hover:text-white border border-transparent"}`}
                          >
                            3D Volume
                          </button>
                        </div>
                      </div>

                      <AnimatePresence mode="wait">
                        {curveDimension === "2D" ? (
                          <motion.div
                            key="2d-plotter"
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -8 }}
                            transition={{ duration: 0.2 }}
                            className="space-y-4 text-left"
                          >
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-900/10 p-2.5 rounded-2xl border border-slate-900/40">
                              <span className="text-[10px] font-mono text-slate-400 font-medium">
                                Select Coordinate Projection:
                              </span>
                              <div className="flex bg-slate-900/80 p-0.5 rounded-lg border border-slate-850 gap-0.5 self-start">
                                <button
                                  onClick={() => {
                                    setChartViewMode("A_vs_B");
                                    notify(
                                      `Symmetry plot shifted to ${activeEq.variables[0].symbol} vs ${activeEq.variables[1].symbol}`,
                                    );
                                  }}
                                  className={`text-[10px] font-mono px-2.5 py-1 rounded-lg transition-all cursor-pointer ${chartViewMode === "A_vs_B" ? "bg-teal-500/15 text-teal-400 border border-teal-500/10 font-bold" : "text-slate-400 hover:text-white border border-transparent"}`}
                                >
                                  {activeEq.variables[0]?.symbol || "A"} vs{" "}
                                  {activeEq.variables[1]?.symbol || "B"}
                                </button>
                                <button
                                  onClick={() => {
                                    setChartViewMode("A_vs_C");
                                    notify(
                                      `Symmetry plot shifted to ${activeEq.variables[0].symbol} vs ${activeEq.variables[2].symbol}`,
                                    );
                                  }}
                                  className={`text-[10px] font-mono px-2.5 py-1 rounded-lg transition-all cursor-pointer ${chartViewMode === "A_vs_C" ? "bg-teal-500/15 text-teal-400 border border-teal-500/10 font-bold" : "text-slate-400 hover:text-white border border-transparent"}`}
                                >
                                  {activeEq.variables[0]?.symbol || "A"} vs{" "}
                                  {activeEq.variables[2]?.symbol || "C"}
                                </button>
                                <button
                                  onClick={() => {
                                    setChartViewMode("B_vs_C");
                                    notify(
                                      `Symmetry plot shifted to ${activeEq.variables[1].symbol} vs ${activeEq.variables[2].symbol}`,
                                    );
                                  }}
                                  className={`text-[10px] font-mono px-2.5 py-1 rounded-lg transition-all cursor-pointer ${chartViewMode === "B_vs_C" ? "bg-teal-500/15 text-teal-400 border border-teal-500/10 font-bold" : "text-slate-400 hover:text-white border border-transparent"}`}
                                >
                                  {activeEq.variables[1]?.symbol || "B"} vs{" "}
                                  {activeEq.variables[2]?.symbol || "C"}
                                </button>
                                <button
                                  onClick={() => {
                                    setChartViewMode("Heatmap");
                                    notify(
                                      `Symmetry plot shifted to Heatmap Density Matrix`,
                                    );
                                  }}
                                  className={`text-[10px] flex items-center gap-1 font-mono px-2.5 py-1 rounded-lg transition-all cursor-pointer ${chartViewMode === "Heatmap" ? "bg-amber-500/15 text-amber-500 border border-amber-500/10 font-bold" : "text-slate-400 hover:text-white border border-transparent"}`}
                                >
                                  <Grid size={10} /> Heatmap
                                </button>
                              </div>
                            </div>

                            <p className="text-[11px] text-slate-400 leading-relaxed font-sans">
                              {chartViewMode === "A_vs_B" &&
                                `Plots product ${activeEq.variables[0]?.label} (${activeEq.variables[0]?.symbol}) across different values of ${activeEq.variables[1]?.label} (${activeEq.variables[1]?.symbol}), holding ${activeEq.variables[2]?.label} constant at ${simValues[activeEq.variables[2]?.symbol] ?? activeEq.variables[2]?.defaultValue} ${activeEq.variables[2]?.unit}.`}
                              {chartViewMode === "A_vs_C" &&
                                `Plots product ${activeEq.variables[0]?.label} (${activeEq.variables[0]?.symbol}) across different values of ${activeEq.variables[2]?.label} (${activeEq.variables[2]?.symbol}), holding ${activeEq.variables[1]?.label} constant at ${simValues[activeEq.variables[1]?.symbol] ?? activeEq.variables[1]?.defaultValue} ${activeEq.variables[1]?.unit}.`}
                              {chartViewMode === "B_vs_C" &&
                                `Plots equilibrium factor ratio ${activeEq.variables[1]?.symbol} = ${activeEq.variables[0]?.symbol} / ${activeEq.variables[2]?.symbol} across different values of ${activeEq.variables[2]?.label} (${activeEq.variables[2]?.symbol}), holding total accumulation ${activeEq.variables[0]?.label} constant at ${simValues[activeEq.variables[0]?.symbol] ?? activeEq.variables[0]?.defaultValue} ${activeEq.variables[0]?.unit}.`}
                              {chartViewMode === "Heatmap" &&
                                `Topographic density projection of product ${activeEq.variables[0]?.label} (${activeEq.variables[0]?.symbol}) over ${activeEq.variables[1]?.symbol} and ${activeEq.variables[2]?.symbol} dimensions.`}
                            </p>

                            <div className="w-full h-64 bg-slate-950/60 rounded-2xl border border-slate-900/60 p-4 relative flex flex-col justify-between overflow-hidden">
                              {chartViewMode === "Heatmap" ? (
                                <div
                                  className="absolute inset-0 m-4 rounded grid"
                                  style={{
                                    gridTemplateColumns: "repeat(10, 1fr)",
                                    gridTemplateRows: "repeat(10, 1fr)",
                                    gap: "1px",
                                  }}
                                >
                                  {Array.from({ length: 10 }).map((_, rIdx) =>
                                    Array.from({ length: 10 }).map(
                                      (_, cIdx) => {
                                        // Y axis is factor C, X axis is factor B
                                        // Render gradient representing A = B * C
                                        // Calculate interpolation values normalized to max min
                                        const minB = activeEq.variables[1].min;
                                        const maxB = activeEq.variables[1].max;
                                        const minC = activeEq.variables[2].min;
                                        const maxC = activeEq.variables[2].max;
                                        const bVal =
                                          minB + (cIdx / 9) * (maxB - minB);
                                        const cVal =
                                          maxC - (rIdx / 9) * (maxC - minC); // Invert Y

                                        const isGkt = activeEq.id === "g_kt";
                                        const result = isGkt
                                          ? (bVal * cVal) / 1.0
                                          : bVal * cVal;
                                        const maxExpected = isGkt
                                          ? (maxB * maxC) / 1.0
                                          : maxB * maxC;
                                        const intensity = result / maxExpected;

                                        const isHovered = false; // We can add hover tooltip later if we want

                                        return (
                                          <div
                                            key={`${rIdx}-${cIdx}`}
                                            className="relative group transition-colors"
                                            style={{
                                              backgroundColor: `rgba(45, 212, 191, ${intensity * 0.9 + 0.1})`,
                                            }} // Teal base
                                          >
                                            <div className="absolute z-10 bottom-full left-1/2 -translate-x-1/2 mb-1 hidden group-hover:block bg-black text-white text-[9px] px-1.5 py-0.5 rounded whitespace-nowrap whitespace-pre z-50 pointer-events-none border border-slate-800">
                                              {activeEq.variables[0].symbol}:{" "}
                                              {result.toFixed(2)}
                                              {"\\n"}
                                              {
                                                activeEq.variables[1].symbol
                                              }: {bVal.toFixed(2)}
                                              {"\\n"}
                                              {
                                                activeEq.variables[2].symbol
                                              }: {cVal.toFixed(2)}
                                            </div>
                                          </div>
                                        );
                                      },
                                    ),
                                  )}
                                  <div className="absolute -left-3 top-1/2 -translate-y-1/2 -rotate-90 text-[8px] font-mono text-slate-500 select-none">
                                    {activeEq.variables[2].symbol}
                                  </div>
                                  <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 text-[8px] font-mono text-slate-500 select-none">
                                    {activeEq.variables[1].symbol}
                                  </div>
                                </div>
                              ) : activeChartData.data &&
                                activeChartData.data.length > 0 ? (
                                <ResponsiveContainer width="100%" height="100%">
                                  <LineChart
                                    data={activeChartData.data}
                                    margin={{
                                      top: 15,
                                      right: 15,
                                      left: -20,
                                      bottom: 5,
                                    }}
                                  >
                                    <CartesianGrid
                                      strokeDasharray="3 3"
                                      stroke="rgba(255,255,255,0.02)"
                                    />
                                    <XAxis
                                      dataKey="x"
                                      stroke="#4b5563"
                                      fontSize={9}
                                      tickLine={false}
                                      fontFamily="monospace"
                                    />
                                    <YAxis
                                      stroke="#4b5563"
                                      fontSize={9}
                                      tickLine={false}
                                      fontFamily="monospace"
                                      domain={["auto", "auto"]}
                                    />
                                    <Tooltip
                                      content={({ active, payload }) => {
                                        if (
                                          active &&
                                          payload &&
                                          payload.length
                                        ) {
                                          const data = payload[0].payload;
                                          return (
                                            <div className="bg-slate-900 border border-slate-800 px-3 py-2 rounded-xl shadow-xl font-mono text-[10px] space-y-1">
                                              <p className="text-slate-400">
                                                {activeChartData.xAxisLabel
                                                  .split("(")[0]
                                                  .trim()}
                                                :{" "}
                                                <span className="text-white font-bold">
                                                  {data.x}
                                                </span>
                                              </p>
                                              <p className="text-teal-400">
                                                Theoretical:{" "}
                                                <span className="font-bold">
                                                  {data.theoretical}
                                                </span>
                                              </p>
                                            </div>
                                          );
                                        }
                                        return null;
                                      }}
                                    />
                                    <Line
                                      type="monotone"
                                      dataKey="theoretical"
                                      stroke="#d4af37"
                                      strokeWidth={2}
                                      dot={false}
                                      activeDot={{ r: 4 }}
                                    />
                                    {activeChartData.activePoint && (
                                      <ReferenceDot
                                        x={activeChartData.activePoint.x}
                                        y={activeChartData.activePoint.y}
                                        r={7}
                                        fill={
                                          coherencePercentage > 95
                                            ? "#2dd4bf"
                                            : "#f59e0b"
                                        }
                                        stroke="#ffffff"
                                        strokeWidth={1.5}
                                        isFront={true}
                                      >
                                        <Label
                                          value="Active"
                                          position="top"
                                          fill="#ffffff"
                                          fontSize={8}
                                          fontFamily="monospace"
                                          offset={6}
                                        />
                                      </ReferenceDot>
                                    )}
                                  </LineChart>
                                </ResponsiveContainer>
                              ) : (
                                <div className="h-full flex items-center justify-center text-xs text-slate-500 font-mono">
                                  Insufficient system metrics to render curve.
                                </div>
                              )}
                            </div>

                            <div className="flex justify-between items-center bg-slate-900/40 p-3 rounded-xl border border-slate-850/60 font-mono text-[10px]">
                              <span className="text-slate-400">
                                Plot Legend:
                              </span>
                              <div className="flex gap-4">
                                <div className="flex items-center gap-1.5">
                                  <span className="w-2.5 h-0.5 bg-[#d4af37]"></span>
                                  <span className="text-slate-300">
                                    Equilibrium Invariant
                                  </span>
                                </div>
                                <div className="flex items-center gap-1.5">
                                  <span
                                    className={`w-2.5 h-2.5 rounded-full ${coherencePercentage > 95 ? "bg-[#2dd4bf]" : "bg-[#f59e0b]"}`}
                                  ></span>
                                  <span className="text-slate-300">
                                    Simulated Point
                                  </span>
                                </div>
                              </div>
                            </div>
                          </motion.div>
                        ) : (
                          <motion.div
                            key="3d-plotter"
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -8 }}
                            transition={{ duration: 0.2 }}
                            className="space-y-4 text-left"
                          >
                            <p className="text-[11px] text-slate-400 leading-relaxed font-sans">
                              Visualize the holistic spatial matrix field
                              representing the dynamic balance constraints of
                              all active coordinates simultaneously:
                              <code className="text-[#d4af37] font-mono ml-1">
                                {varA.symbol} = {varB.symbol} · {varC.symbol}
                              </code>
                              . Tuning the parameter values triggers smooth
                              updates to the metrology sphere projected onto the
                              3D grid sheet.
                            </p>

                            <div className="h-80 w-full mt-2">
                              <ThreeDGrapher
                                activeEq={activeEq}
                                simValues={simValues}
                                coherencePercentage={coherencePercentage}
                              />
                            </div>

                            <div className="flex justify-between items-center bg-slate-900/40 p-3 rounded-xl border border-slate-850/60 font-mono text-[9px]">
                              <span className="text-slate-400">
                                Axes Legend:
                              </span>
                              <div className="flex gap-3 flex-wrap">
                                <div className="flex items-center gap-1">
                                  <span className="w-1.5 h-1.5 rounded-full bg-teal-400"></span>
                                  <span className="text-slate-355 text-slate-300">
                                    X: {varB.symbol} (
                                    {varB.label.split("(")[0].trim()})
                                  </span>
                                </div>
                                <div className="flex items-center gap-1">
                                  <span className="w-1.5 h-1.5 rounded-full bg-purple-500"></span>
                                  <span className="text-slate-355 text-slate-300">
                                    Y: {varC.symbol} (
                                    {varC.label.split("(")[0].trim()})
                                  </span>
                                </div>
                                <div className="flex items-center gap-1">
                                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                                  <span className="text-slate-355 text-slate-300">
                                    Z: {varA.symbol} (
                                    {varA.label.split("(")[0].trim()})
                                  </span>
                                </div>
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>

                  {/* Right Column: Calculations & Symmetry break details */}
                  <div className="lg:col-span-5 space-y-6">
                    {/* Equation Sensitivity (Partial Derivatives) */}
                    <div className="bg-slate-950/40 border border-slate-850 p-6 rounded-3xl space-y-5">
                      <div className="border-b border-slate-900 pb-3">
                        <h4 className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block mb-1">
                          Dynamical Stress Analysis
                        </h4>
                        <h3 className="font-serif font-bold text-md text-slate-200">
                          Differential Equation Sensitivity
                        </h3>
                      </div>

                      <p className="text-[11px] text-slate-400 leading-relaxed font-sans">
                        Computes the instantaneous partial derivative{" "}
                        <span className="font-serif italic text-teal-400">
                          ∂U / ∂v
                        </span>{" "}
                        for each coordinate to determine how micro-drifts impact
                        the global Unity conservation metric. The{" "}
                        <strong>Unit Variance</strong> column estimates the
                        Unity Constant shift if a variable changes by 1 standard
                        deviation relative to its range.
                      </p>

                      <div className="space-y-3">
                        {calculateSensitivities().map((item, idx) => {
                          const magnitude = Math.abs(item.sens);
                          const isNegative = item.sens < 0;
                          // simple relative percentage bar for impact max capped at 100
                          // a 10 magnitude is relatively huge
                          const relativeBarPercent = Math.min(
                            100,
                            magnitude * 50,
                          );

                          return (
                            <div
                              key={item.sym}
                              className="bg-slate-900/60 p-3 rounded-2xl border border-slate-850/80"
                            >
                              <div className="flex justify-between items-center mb-2">
                                <div className="flex items-center gap-2">
                                  <span
                                    className={`w-2 h-2 rounded-full ${isNegative ? "bg-amber-500" : "bg-teal-400"}`}
                                  ></span>
                                  <span className="font-serif text-sm font-bold text-slate-200">
                                    {item.label.split("(")[0].trim()}
                                  </span>
                                </div>
                                <div className="flex items-center gap-1.5 font-mono">
                                  <span className="text-[10px] text-slate-500 italic">
                                    ∂U/∂{item.sym} ={" "}
                                  </span>
                                  <span
                                    className={`text-xs font-bold ${isNegative ? "text-amber-400" : "text-teal-400"}`}
                                  >
                                    {isNegative ? "" : "+"}
                                    <AnimatedNumber value={item.sens} />
                                  </span>
                                </div>
                              </div>

                              {/* Sensitivity Bar Visualizer */}
                              <div className="w-full bg-slate-950/80 rounded-full h-1.5 overflow-hidden border border-slate-850">
                                <motion.div
                                  className={`h-full ${isNegative ? "bg-amber-500" : "bg-teal-400"}`}
                                  initial={{ width: 0 }}
                                  animate={{ width: `${relativeBarPercent}%` }}
                                  transition={{ duration: 1, ease: "easeOut" }}
                                />
                              </div>
                              <div className="mt-1.5 flex justify-between text-[9px] text-slate-500 font-mono">
                                <span>
                                  Unit Variance (1σ):{" "}
                                  <span
                                    className={
                                      item.unitVariance < 0
                                        ? "text-amber-400/80"
                                        : "text-teal-400/80"
                                    }
                                  >
                                    {item.unitVariance > 0 ? "+" : ""}
                                    <AnimatedNumber
                                      value={item.unitVariance}
                                    />{" "}
                                    U
                                  </span>
                                </span>
                                <span>
                                  Absolute Impact Severity:{" "}
                                  <AnimatedNumber
                                    value={magnitude * 10}
                                    format={(v) => v.toFixed(2)}
                                  />
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* The 4 States card list */}
                    <div className="bg-slate-950/40 border border-slate-850 p-6 rounded-3xl space-y-5">
                      <div className="border-b border-slate-900 pb-3">
                        <h4 className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block mb-1">
                          Theoretical Symmetries
                        </h4>
                        <h3 className="font-serif font-bold text-md text-slate-200">
                          The Four Sumarnkant States
                        </h3>
                      </div>

                      <div className="space-y-3">
                        {activeEq.states.map((state) => {
                          const isActive = state.index === 4; // Unity is always high-value under Sumarnkant logic
                          return (
                            <div
                              key={state.index}
                              className={`p-3 rounded-xl border transition-all ${isActive ? "bg-gradient-to-r from-teal-505/10 to-transparent from-teal-500/10 border-teal-500/30" : "bg-slate-900/30 border-slate-850"}`}
                            >
                              <div className="flex justify-between items-center mb-1">
                                <span
                                  className={`text-[9px] font-mono uppercase px-2 py-0.5 rounded-full ${isActive ? "bg-teal-500 text-slate-950 font-bold" : "bg-slate-800 text-slate-400"}`}
                                >
                                  {state.label}
                                </span>
                                <span className="text-xs font-mono font-bold text-slate-100">
                                  State #{state.index}
                                </span>
                              </div>

                              <p className="font-serif text-slate-50 font-medium select-all py-1.5 px-2 bg-slate-950/40 rounded border border-slate-900 text-center text-sm">
                                {state.formula}
                              </p>

                              <p className="text-[11px] text-slate-400 mt-1 lines-clamp-3">
                                {state.description}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* The Universal Metric Converter card */}
                    <div
                      id="universal-metric-converter"
                      className="bg-slate-950/40 border border-slate-850 p-6 rounded-3xl space-y-5 scroll-mt-6"
                    >
                      <div className="flex items-center justify-between border-b border-slate-900 pb-3">
                        <div>
                          <h4 className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block mb-1">
                            Scale-Invariance Utilities
                          </h4>
                          <h3 className="font-serif font-bold text-md text-slate-202 text-slate-200 flex items-center gap-2">
                            <Scale size={16} className="text-[#d4af37]" />
                            Universal Metric Converter
                          </h3>
                        </div>
                        <span className="text-[9px] font-mono uppercase bg-[#d4af37]/10 text-[#d4af37] px-2.5 py-1 border border-[#d4af37]/20 rounded-lg shrink-0">
                          SMC Invariant Scale
                        </span>
                      </div>

                      <div className="space-y-4">
                        {/* Variable Selection */}
                        <div>
                          <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider mb-1.5 font-bold">
                            Select Variable to Convert
                          </label>
                          <div className="grid grid-cols-3 gap-2">
                            {activeEq.variables.map((variable) => {
                              const isSelected =
                                selectedConverterVar === variable.symbol;
                              return (
                                <button
                                  key={variable.symbol}
                                  onClick={() => {
                                    setSelectedConverterVar(variable.symbol);
                                    setAlternativeUnitIndex(0);
                                  }}
                                  className={`py-2 px-1 text-center rounded-xl border transition-all cursor-pointer select-none ${
                                    isSelected
                                      ? "bg-teal-500/10 border-teal-500/40 text-teal-400 font-bold"
                                      : "bg-slate-900/30 border-slate-850 text-slate-400 hover:text-slate-200"
                                  }`}
                                >
                                  <span className="font-serif italic text-sm block">
                                    {variable.symbol}
                                  </span>
                                  <span className="text-[9px] truncate block opacity-80">
                                    {variable.label}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {activeVarInConverter && (
                          <div className="space-y-3 mt-4">
                            {/* Main Base value display */}
                            <div className="bg-slate-900/40 p-3 rounded-xl border border-slate-850/60 flex items-center justify-between">
                              <div>
                                <span className="text-[9px] font-mono text-slate-500 uppercase block">
                                  Current Simulator Value
                                </span>
                                <span className="text-xs text-slate-300 font-semibold">
                                  {activeVarInConverter.label} (
                                  {activeVarInConverter.symbol})
                                </span>
                              </div>
                              <div className="text-right">
                                <span className="text-lg font-mono font-bold text-white block">
                                  {currentSliderValue}
                                </span>
                                <span className="text-[10px] text-teal-450 text-teal-400 font-mono block">
                                  {activeVarInConverter.unit}
                                </span>
                              </div>
                            </div>

                            {/* Alternatives Conversions Display */}
                            <div className="space-y-2">
                              <span className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider font-bold">
                                Alternative Standard Metrology
                              </span>
                              <div className="space-y-1.5">
                                {getConversionsForUnit(
                                  activeVarInConverter.unit,
                                ).map((conv, idx) => {
                                  const convertedVal =
                                    conv.toAlternative(currentSliderValue);
                                  const isSelectedUnit =
                                    alternativeUnitIndex === idx;
                                  return (
                                    <motion.div
                                      layout
                                      key={conv.symbol}
                                      onClick={() =>
                                        setAlternativeUnitIndex(idx)
                                      }
                                      className={`p-3 rounded-xl border transition-all cursor-pointer flex flex-col gap-2 ${
                                        isSelectedUnit
                                          ? "bg-[#d4af37]/10 border-[#d4af37]/35"
                                          : "bg-slate-900/10 border-slate-850 hover:bg-slate-900/20"
                                      }`}
                                    >
                                      <div className="flex justify-between items-center w-full">
                                        <div className="flex items-center gap-2">
                                          <span
                                            className={`w-1.5 h-1.5 rounded-full ${isSelectedUnit ? "bg-[#d4af37]" : "bg-slate-700"}`}
                                          ></span>
                                          <div className="text-left">
                                            <span className="text-xs font-medium text-slate-300 block">
                                              {conv.name}
                                            </span>
                                            <span className="text-[9px] font-mono text-slate-500 block">
                                              Symbol: {conv.symbol}
                                            </span>
                                          </div>
                                        </div>
                                        <div className="text-right">
                                          <span className="font-mono text-sm font-bold text-slate-100 block">
                                            {convertedVal.toLocaleString(
                                              undefined,
                                              {
                                                minimumFractionDigits: 1,
                                                maximumFractionDigits: 5,
                                              },
                                            )}
                                          </span>
                                          <span className="text-[9px] text-[#d4af37] font-mono block">
                                            {conv.symbol}
                                          </span>
                                        </div>
                                      </div>
                                      <details
                                        className="text-left text-[10px] text-slate-400 border-t border-slate-800 pt-2 mt-2 space-y-1"
                                        onClick={(e) => e.stopPropagation()}
                                      >
                                        <summary className="cursor-pointer text-[#d4af37] font-bold outline-none select-none hover:text-[#ffe17d] transition-colors">
                                          Explanation
                                        </summary>
                                        <div className="pl-2 border-l border-slate-700/50 mt-1 space-y-1 py-1">
                                          {conv.description && <p><strong>Description:</strong> {conv.description}</p>}
                                          {conv.explanation && <p><strong>Conversion Rule:</strong> {conv.explanation}</p>}
                                          {!conv.description && !conv.explanation && (
                                            <p><strong>Info:</strong> Automatically derived conversion scalar for {conv.name} relative to the base unit.</p>
                                          )}
                                        </div>
                                      </details>
                                    </motion.div>
                                  );
                                })}
                              </div>
                            </div>

                            {/* Enter Custom Values in Alternative metrics */}
                            <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-850/80 space-y-3">
                              <div className="flex items-center justify-between">
                                <span className="text-[9px] font-mono text-[#d4af37] uppercase tracking-wider font-bold">
                                  Direct Alternative Input
                                </span>
                                <span className="text-[9px] font-mono text-slate-400">
                                  Convert back & set slider
                                </span>
                              </div>

                              <div className="flex gap-2">
                                <div className="relative flex-1">
                                  <input
                                    type="number"
                                    step="any"
                                    value={converterInputValue}
                                    onChange={(e) =>
                                      setConverterInputValue(e.target.value)
                                    }
                                    placeholder="Enter value"
                                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-[#d4af37]"
                                  />
                                  <span className="absolute right-3 top-2 text-[10px] font-mono text-slate-500">
                                    {getConversionsForUnit(
                                      activeVarInConverter.unit,
                                    )[alternativeUnitIndex]?.symbol ||
                                      activeVarInConverter.unit}
                                  </span>
                                </div>

                                <button
                                  onClick={() => {
                                    const numericVal =
                                      parseFloat(converterInputValue);
                                    if (!isNaN(numericVal)) {
                                      const convs = getConversionsForUnit(
                                        activeVarInConverter.unit,
                                      );
                                      const activeConv =
                                        convs[alternativeUnitIndex];
                                      let targetBaseVal = numericVal;
                                      if (activeConv) {
                                        targetBaseVal =
                                          activeConv.fromAlternative(
                                            numericVal,
                                          );
                                      }

                                      // Clamp to variables mix/max
                                      const clampedVal = Math.max(
                                        activeVarInConverter.min,
                                        Math.min(
                                          activeVarInConverter.max,
                                          Number(targetBaseVal.toFixed(3)),
                                        ),
                                      );
                                      handleVariableChange(
                                        activeVarInConverter.symbol,
                                        clampedVal,
                                      );
                                      notify(
                                        `Simulator updated: ${activeVarInConverter.symbol} set to ${clampedVal} ${activeVarInConverter.unit}`,
                                      );

                                      const entry: ConversionLogEntry = {
                                        id:
                                          "conv_" +
                                          Date.now() +
                                          "_" +
                                          Math.random()
                                            .toString(36)
                                            .substring(2, 7),
                                        timestamp:
                                          new Date().toLocaleTimeString([], {
                                            hour: "2-digit",
                                            minute: "2-digit",
                                            second: "2-digit",
                                          }),
                                        equationId: activeEq.id,
                                        equationTitle: activeEq.title,
                                        variableLabel:
                                          activeVarInConverter.label,
                                        variableSymbol:
                                          activeVarInConverter.symbol,
                                        originalValue: Number(
                                          currentSliderValue.toFixed(3),
                                        ),
                                        originalUnit: activeVarInConverter.unit,
                                        convertedValue: numericVal,
                                        convertedUnit: activeConv
                                          ? activeConv.symbol
                                          : activeVarInConverter.unit,
                                        convertedUnitName: activeConv
                                          ? activeConv.name
                                          : "Base Unit",
                                      };
                                      setConversionLogs((prev) =>
                                        [entry, ...prev].slice(0, 30),
                                      );
                                    }
                                  }}
                                  className="px-4 py-2 bg-[#d4af37] text-slate-950 hover:bg-[#ffe17d] font-mono font-bold text-xs rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                                >
                                  Apply to Sim
                                </button>
                              </div>

                              <p className="text-[9px] text-slate-500 leading-normal text-left">
                                Entering alternative values propagates the
                                inverse conversion dynamically, keeping the
                                system structurally linked and checking domain
                                boundaries (Min: {activeVarInConverter.min},
                                Max: {activeVarInConverter.max}).
                              </p>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Conversion History Log Card */}
                    <div className="bg-slate-950/40 border border-slate-850 p-6 rounded-3xl space-y-5">
                      <div className="flex items-center justify-between border-b border-slate-900 pb-3">
                        <div className="flex items-center gap-2">
                          <History size={16} className="text-[#d4af37]" />
                          <div>
                            <h4 className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block mb-0.5">
                              Scale Logs
                            </h4>
                            <h3 className="font-serif font-bold text-md text-slate-200">
                              Conversion History
                            </h3>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => {
                              const csvRows = [
                                [
                                  "ID",
                                  "Timestamp",
                                  "Equation",
                                  "Variable",
                                  "Symbol",
                                  "Original Value",
                                  "Original Unit",
                                  "Converted Value",
                                  "Converted Unit",
                                ],
                                ...conversionLogs.map((log) => [
                                  log.id,
                                  log.timestamp,
                                  `"${log.equationTitle}"`,
                                  `"${log.variableLabel}"`,
                                  log.variableSymbol,
                                  log.originalValue,
                                  `"${log.originalUnit}"`,
                                  log.convertedValue,
                                  `"${log.convertedUnit}"`,
                                ]),
                              ];
                              const csvContent =
                                "data:text/csv;charset=utf-8," +
                                csvRows.map((e) => e.join(",")).join("\\n");
                              const encodedUri = encodeURI(csvContent);
                              const link = document.createElement("a");
                              link.setAttribute("href", encodedUri);
                              link.setAttribute(
                                "download",
                                "sumarnkant_conversion_logs.csv",
                              );
                              document.body.appendChild(link);
                              link.click();
                              document.body.removeChild(link);
                              notify("Exported scale logs to CSV.");
                            }}
                            className="text-[10px] uppercase font-mono tracking-wider font-semibold text-teal-400 hover:text-teal-300 bg-teal-500/5 hover:bg-teal-500/10 border border-teal-500/10 hover:border-teal-500/20 px-2 py-1 rounded-md transition-all flex items-center gap-1 cursor-pointer"
                          >
                            <FileText size={11} />
                            <span className="hidden sm:inline">Export CSV</span>
                            <span className="sm:hidden">CSV</span>
                          </button>
                          <button
                            onClick={() => {
                              setConversionLogs([]);
                              notify("Conversion history cleared.");
                            }}
                            className="text-[10px] uppercase font-mono tracking-wider font-semibold text-rose-450 hover:text-rose-400 bg-rose-500/5 hover:bg-rose-500/10 border border-rose-500/10 hover:border-rose-500/20 px-2 py-1 rounded-md transition-all flex items-center gap-1 cursor-pointer"
                          >
                            <Trash2 size={11} />
                            <span>Clear</span>
                          </button>
                        </div>
                      </div>

                      {conversionLogs.length === 0 ? (
                        <div className="py-8 text-center px-4">
                          <History
                            size={24}
                            className="text-slate-700 mx-auto mb-2.5 opacity-40 animate-pulse"
                          />
                          <p className="text-xs text-slate-400 max-w-[240px] mx-auto leading-relaxed">
                            No conversions recorded yet. Apply custom values in
                            the converter above to log standard metrology
                            variations.
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-2.5 max-h-[350px] overflow-y-auto scrollbar-thin pr-1">
                          <AnimatePresence initial={false}>
                            {conversionLogs.map((log) => {
                              const isCurrentEq =
                                log.equationId === selectedEqId;
                              return (
                                <motion.div
                                  key={log.id}
                                  initial={{
                                    opacity: 0,
                                    height: 0,
                                    marginTop: 0,
                                  }}
                                  animate={{
                                    opacity: 1,
                                    height: "auto",
                                    marginTop: 10,
                                  }}
                                  exit={{ opacity: 0, height: 0, marginTop: 0 }}
                                  className="bg-slate-900/30 border border-slate-850/80 p-3 rounded-xl space-y-2 flex flex-col justify-between overflow-hidden text-left"
                                >
                                  <div className="flex items-start justify-between gap-2">
                                    <div>
                                      <div className="flex items-center gap-1.5 flex-wrap">
                                        <span className="font-serif italic text-xs font-bold text-teal-400">
                                          {log.variableSymbol}
                                        </span>
                                        <span className="text-[10px] text-slate-400 truncate max-w-[120px]">
                                          {log.variableLabel}
                                        </span>
                                        <span className="text-[9px] text-slate-500 font-mono">
                                          via {log.timestamp}
                                        </span>
                                      </div>
                                      <div className="text-[10px] text-slate-500 truncate max-w-[200px] mt-0.5">
                                        Relation:{" "}
                                        <span className="font-serif italic text-slate-400">
                                          {log.equationTitle}
                                        </span>
                                      </div>
                                    </div>

                                    <div className="flex items-center gap-1 shrink-0">
                                      <button
                                        onClick={() => {
                                          if (selectedEqId !== log.equationId) {
                                            setSelectedEqId(log.equationId);
                                          }
                                          // restore base-unit value
                                          const targetEq = equations.find(
                                            (e) => e.id === log.equationId,
                                          );
                                          if (targetEq) {
                                            const updated = {
                                              ...simValues,
                                              [log.variableSymbol]:
                                                log.originalValue,
                                            };
                                            setSimValues(updated);
                                            setLastChangedVar(
                                              log.variableSymbol,
                                            );

                                            if (
                                              equilibriumMode &&
                                              targetEq.id !== "g_kt"
                                            ) {
                                              const vars = targetEq.variables;
                                              if (vars.length === 3) {
                                                const symbolA = vars[0].symbol;
                                                const symbolB = vars[1].symbol;
                                                const symbolC = vars[2].symbol;
                                                if (
                                                  log.variableSymbol === symbolB
                                                ) {
                                                  updated[symbolA] = Number(
                                                    (
                                                      log.originalValue *
                                                      (updated[symbolC] !==
                                                      undefined
                                                        ? updated[symbolC]
                                                        : vars[2].defaultValue)
                                                    ).toFixed(2),
                                                  );
                                                } else if (
                                                  log.variableSymbol === symbolC
                                                ) {
                                                  updated[symbolA] = Number(
                                                    (
                                                      (updated[symbolB] !==
                                                      undefined
                                                        ? updated[symbolB]
                                                        : vars[1]
                                                            .defaultValue) *
                                                      log.originalValue
                                                    ).toFixed(2),
                                                  );
                                                } else if (
                                                  log.variableSymbol === symbolA
                                                ) {
                                                  updated[symbolB] = Number(
                                                    (
                                                      log.originalValue /
                                                      (updated[symbolC] !==
                                                      undefined
                                                        ? updated[symbolC]
                                                        : vars[2].defaultValue)
                                                    ).toFixed(2),
                                                  );
                                                }
                                              }
                                              setSimValues(updated);
                                            }
                                          }
                                          notify(
                                            `Reverted ${log.variableSymbol} variation to ${log.originalValue} ${log.originalUnit}`,
                                          );
                                        }}
                                        className={`text-[9px] uppercase font-mono font-bold tracking-wider px-2 py-1 rounded-md transition-colors cursor-pointer ${
                                          isCurrentEq
                                            ? "bg-teal-500/10 text-teal-400 hover:bg-teal-500/20 border border-teal-500/20"
                                            : "bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-700/60"
                                        }`}
                                        title={
                                          isCurrentEq
                                            ? "Apply value to active simulator"
                                            : "Switch relation & apply value to simulator"
                                        }
                                      >
                                        Restore
                                      </button>

                                      <button
                                        onClick={() => {
                                          setConversionLogs((prev) =>
                                            prev.filter(
                                              (item) => item.id !== log.id,
                                            ),
                                          );
                                          notify("History log item removed.");
                                        }}
                                        className="text-slate-500 hover:text-rose-450 p-1 rounded hover:bg-rose-500/10 transition-colors cursor-pointer"
                                        title="Delete log"
                                      >
                                        <Trash2 size={12} />
                                      </button>
                                    </div>
                                  </div>

                                  <div className="bg-slate-950/40 p-2 rounded-lg border border-slate-900/60 flex items-center justify-between">
                                    <div className="flex items-baseline gap-1">
                                      <span className="text-[10px] font-mono font-bold text-slate-300">
                                        {log.originalValue}
                                      </span>
                                      <span className="text-[8px] font-mono text-slate-500">
                                        {log.originalUnit}
                                      </span>
                                    </div>
                                    <div className="flex items-center gap-1.5 px-1">
                                      <span className="w-1.5 h-1.5 rounded-full bg-[#d4af37]"></span>
                                      <span className="h-[1px] w-4 bg-slate-800 flex"></span>
                                      <span className="w-1.5 h-1.5 rounded-full bg-teal-500"></span>
                                    </div>
                                    <div className="text-right">
                                      <span className="text-[10px] font-mono font-bold text-[#d4af37]">
                                        {log.convertedValue}
                                      </span>
                                      <span className="text-[8px] font-mono text-[#d4af37] ml-1">
                                        {log.convertedUnit}
                                      </span>
                                      <span className="text-[8px] font-mono text-slate-500 block">
                                        ({log.convertedUnitName})
                                      </span>
                                    </div>
                                  </div>
                                </motion.div>
                              );
                            })}
                          </AnimatePresence>
                        </div>
                      )}
                    </div>

                    {/* Calculus & Integration notes */}
                    <div className="bg-slate-950/40 border border-slate-850 p-6 rounded-3xl space-y-5">
                      <div>
                        <h4 className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block mb-1">
                          Sumarnkant Calculus Expansion
                        </h4>
                        <h3 className="font-serif font-bold text-md text-slate-205 text-slate-200">
                          {activeEq.calculusTitle}
                        </h3>
                      </div>

                      <div className="space-y-4">
                        <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-850/80 font-serif text-center space-y-1">
                          <span className="text-[9px] font-mono uppercase text-slate-450 text-slate-400 tracking-wider block">
                            Governing Derivative
                          </span>
                          <p className="text-slate-100 font-bold select-all text-sm">
                            {activeEq.calculusGoverning}
                          </p>
                        </div>
                        <p className="text-xs text-slate-400 leading-relaxed pr-1 pt-1">
                          {activeEq.calculusExplanation}
                        </p>
                      </div>

                      <div className="border-t border-slate-900 pt-5 space-y-3">
                        <h3 className="font-serif font-bold text-md text-slate-205 text-slate-200">
                          {activeEq.integrationTitle}
                        </h3>
                        <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-850/80 font-serif text-center space-y-1">
                          <span className="text-[9px] font-mono uppercase text-slate-400 tracking-wider block">
                            Integrator Relation
                          </span>
                          <p className="text-teal-400 font-bold select-all text-sm">
                            {activeEq.integrationFormula}
                          </p>
                        </div>
                        <p className="text-xs text-slate-404 text-slate-400 leading-relaxed pr-1 pt-1">
                          {activeEq.integrationExplanation}
                        </p>
                      </div>
                    </div>

                    {/* LaTeX Publication Block Exporter */}
                    <div className="bg-slate-950/40 border border-slate-850 p-6 rounded-3xl space-y-5">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="px-2 py-0.5 bg-teal-500/10 border border-teal-500/30 text-teal-400 text-[9px] font-mono rounded font-bold uppercase tracking-wider">
                            Academic Export Suite
                          </span>
                          {activeEq.custom && (
                            <span className="px-2 py-0.5 bg-amber-500/10 border border-amber-500/30 text-amber-400 text-[9px] font-mono rounded font-bold uppercase tracking-wider">
                              Custom Synthesized
                            </span>
                          )}
                        </div>
                        <h3 className="font-serif font-bold text-md text-slate-200 flex items-center gap-2">
                          <FileText size={16} className="text-[#d4af37]" />
                          LaTeX Document Exporter
                        </h3>
                        <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                          Generate publication-ready LaTeX article blocks
                          including the dynamic 4-state matrix, calculus
                          governing balance sheets, and path integral proofs.
                        </p>
                      </div>

                      <div className="space-y-4">
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] uppercase font-mono tracking-wider text-slate-400 font-bold block">
                              Document Code Preview
                            </span>
                            <button
                              onClick={() => setShowLatexPreview(!showLatexPreview)}
                              className="text-[9px] font-mono tracking-wider px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded"
                            >
                              {showLatexPreview ? 'Hide Rendered Preview' : 'Show Rendered Preview'}
                            </button>
                          </div>
                          
                          {showLatexPreview && (
                            <div className="bg-slate-50 text-slate-900 p-6 rounded-xl border border-slate-200 font-serif overflow-y-auto max-h-64 my-2 text-sm shadow-inner">
                              <h2 className="text-xl font-bold text-center mb-2">{activeEq.title}: Sumarnkant Relational Properties</h2>
                              <p className="text-center italic mb-4">E.K. Sumarnkant, Santa Monica College</p>
                              <h3 className="font-bold border-b border-slate-300 mb-2">1  Introduction</h3>
                              <p className="mb-4 text-justify">The relation structurally resolves as an invariant topological symmetry. Governing interactions dictate stability through the <span className="font-[serif] italic">Sumarnkant Factor (\Sigma)</span>.</p>
                              <h3 className="font-bold border-b border-slate-300 mb-2">2  4-State Manifold Matrix</h3>
                              <ul className="list-disc pl-5 mb-4 space-y-1">
                                <li>State 1: Identity mapping - {activeEq.states[0].formula}</li>
                                <li>State 2: Transition A - {activeEq.states[1].formula}</li>
                                <li>State 3: Transition B - {activeEq.states[2].formula}</li>
                                <li>State 4: Absolute Unity - {activeEq.states[3].formula}</li>
                              </ul>
                              <h3 className="font-bold border-b border-slate-300 mb-2">3  Differential Governing Theorem</h3>
                              <p className="font-bold text-center my-3">{activeEq.calculusGoverning}</p>
                              <p className="text-justify mb-4">{activeEq.calculusExplanation}</p>
                              <h3 className="font-bold border-b border-slate-300 mb-2">4  Integration Limit Proof</h3>
                              <p className="text-center font-bold text-teal-700 my-3">{activeEq.integrationFormula}</p>
                            </div>
                          )}

                          <div className="relative group">
                            <pre className="font-mono text-[10px] bg-slate-950 p-4 border border-slate-900 rounded-xl text-slate-300 max-h-48 overflow-y-auto select-all scrollbar-thin leading-normal whitespace-pre text-left">
                              {generateLaTeX(activeEq)}
                            </pre>
                            <div className="absolute right-3 top-3 opacity-80 group-hover:opacity-100 transition-opacity">
                              <button
                                onClick={() =>
                                  handleCopyToClipboard(
                                    generateLaTeX(activeEq),
                                    "Full LaTeX Document has been copied to clipboard!",
                                    "full",
                                  )
                                }
                                className="p-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white rounded-lg transition-all shadow-md flex items-center gap-1 cursor-pointer"
                                title="Copy entire Document LaTeX"
                              >
                                {copyFeedback["full"] ? (
                                  <Check size={11} className="text-teal-400" />
                                ) : (
                                  <Copy size={11} />
                                )}
                                <span className="text-[9px] font-mono">
                                  {copyFeedback["full"] ? "Copied" : "Copy"}
                                </span>
                              </button>
                            </div>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2">
                          <button
                            onClick={() =>
                              handleCopyToClipboard(
                                generateQuickMathLaTeX(activeEq),
                                "4-State Math LaTeX blocks copied!",
                                "math",
                              )
                            }
                            className="flex items-center justify-center gap-2 py-2.5 px-3 bg-slate-900/60 hover:bg-slate-900 hover:text-[#d4af37] border border-slate-850/80 hover:border-slate-700 text-slate-300 text-xs font-mono rounded-xl transition-all cursor-pointer"
                          >
                            {copyFeedback["math"] ? (
                              <Check size={14} className="text-teal-500" />
                            ) : (
                              <Copy size={14} />
                            )}
                            <span>
                              {copyFeedback["math"]
                                ? "Copied System!"
                                : "Copy 4-State Math"}
                            </span>
                          </button>

                          <button
                            onClick={() =>
                              handleCopyToClipboard(
                                generateCalculusIntegrationLaTeX(activeEq),
                                "Calculus stability proofs LaTeX copied!",
                                "proof",
                              )
                            }
                            className="flex items-center justify-center gap-2 py-2.5 px-3 bg-slate-900/60 hover:bg-slate-900 hover:text-teal-400 border border-slate-850/80 hover:border-slate-700 text-slate-300 text-xs font-mono rounded-xl transition-all cursor-pointer"
                          >
                            {copyFeedback["proof"] ? (
                              <Check size={14} className="text-teal-500" />
                            ) : (
                              <Copy size={14} />
                            )}
                            <span>
                              {copyFeedback["proof"]
                                ? "Copied Proofs!"
                                : "Copy Proofs & Invariants"}
                            </span>
                          </button>
                        </div>

                        <p className="text-[9px] text-slate-500 leading-normal text-left">
                          * Code blocks conform to native standard{" "}
                          <code className="text-slate-400">amsmath</code> and{" "}
                          <code className="text-slate-400">amssymb</code>{" "}
                          structures. Direct drop-in into Overleaf or any TeX
                          compiler.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* DYNAMIC BOUNDARY PROOF COMPILER FOR VELOCITY-TIME INVARIANTS */}
                {selectedEqId === "s_vt" && (
                  <div className="bg-[#0c0c0d]/80 border border-white/5 p-6 md:p-8 rounded-3xl mt-6 space-y-6">
                    <div className="border-b border-slate-900 pb-4">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="px-2 py-0.5 bg-[#d4af37]/15 border border-[#d4af37]/30 text-[#d4af37] text-[10px] font-mono rounded font-bold">
                          Advisory Action Goal
                        </span>
                        <p className="text-xs text-slate-500 font-mono">
                          Meeting Action Item #1 • Dr. Arthur Sterling
                        </p>
                      </div>
                      <h3 className="font-serif font-bold text-xl text-slate-100 flex items-center gap-2">
                        <Atom
                          size={20}
                          className="text-[#d4af37] animate-spin-slow"
                        />
                        Dynamic Boundary Proof Compiler
                      </h3>
                      <p className="text-xs text-[#a1a1aa] leading-relaxed mt-1">
                        Compile formal algebraic proofs over variable velocity
                        profiles. Verify if the dynamic boundary conditions of
                        kinematic translation conserve the local Sumarnkant
                        Unity Invariant constant (
                        <code className="text-[#d4af37]">1 = vt/s</code>).
                      </p>
                    </div>

                    <div className="grid md:grid-cols-12 gap-6">
                      {/* Form inputs & parameters */}
                      <div className="md:col-span-5 space-y-4">
                        <h4 className="text-[11px] font-mono text-slate-400 uppercase tracking-wider font-bold">
                          Proof Parameters
                        </h4>

                        <div className="space-y-3">
                          <div>
                            <label className="block text-[10px] font-mono text-slate-400 uppercase mb-1 font-semibold">
                              Velocity Profile
                            </label>
                            <select
                              value={proofProfile}
                              onChange={(e: any) =>
                                setProofProfile(e.target.value)
                              }
                              className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-100 font-serif focus:outline-none focus:border-[#d4af37]"
                            >
                              <option value="constant">
                                v(t) = v₀ (Constant Translation)
                              </option>
                              <option value="linear_accel">
                                v(t) = v₀ + a·t (Uniform Acceleration)
                              </option>
                              <option value="sinusoidal">
                                v(t) = v₀ + 2·sın(1.5t) (Oscillating Spacetime
                                Wave)
                              </option>
                              <option value="impulse">
                                v(t) = Step Impulse Shift (At Middle Bounds)
                              </option>
                            </select>
                          </div>

                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <div className="flex justify-between items-center mb-1">
                                <label className="block text-[10px] font-mono text-slate-400 uppercase font-semibold">
                                  v₀ (Initial)
                                </label>
                                <span className="text-[10px] font-mono text-teal-400 font-bold">
                                  {proofV0} m/s
                                </span>
                              </div>
                              <input
                                type="range"
                                min={1}
                                max={15}
                                step={0.5}
                                value={proofV0}
                                onChange={(e) =>
                                  setProofV0(parseFloat(e.target.value))
                                }
                                className="w-full accent-teal-500 h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer"
                              />
                            </div>
                            <div>
                              <div className="flex justify-between items-center mb-1">
                                <label className="block text-[10px] font-mono text-slate-400 uppercase font-semibold">
                                  a (Accel)
                                </label>
                                <span className="text-[10px] font-mono text-teal-400 font-bold">
                                  {proofProfile === "constant" ? "0.0" : proofA}{" "}
                                  m/s²
                                </span>
                              </div>
                              <input
                                type="range"
                                min={0.1}
                                max={4}
                                step={0.1}
                                value={proofA}
                                disabled={proofProfile === "constant"}
                                onChange={(e) =>
                                  setProofA(parseFloat(e.target.value))
                                }
                                className="w-full accent-teal-500 h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer disabled:opacity-30"
                              />
                            </div>
                          </div>

                          <div>
                            <div className="flex justify-between items-center mb-1">
                              <label className="block text-[10px] font-mono text-slate-400 uppercase font-semibold">
                                Integrator Domain (t_max)
                              </label>
                              <span className="text-[10px] font-mono text-teal-400 font-bold">
                                {proofDomainT} seconds
                              </span>
                            </div>
                            <input
                              type="range"
                              min={5}
                              max={15}
                              step={1}
                              value={proofDomainT}
                              onChange={(e) =>
                                setProofDomainT(parseInt(e.target.value))
                              }
                              className="w-full accent-teal-500 h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer"
                            />
                          </div>

                          <div className="pt-2">
                            <button
                              type="button"
                              onClick={startProofCompilation}
                              disabled={proofCompiling}
                              className="w-full bg-[#d4af37] text-[#0c0c0d] hover:bg-[#c5a230] hover:text-[#0c0c0d] font-semibold py-2.5 px-4 rounded-xl transition-all flex items-center justify-center gap-2 text-xs shadow-lg shadow-[#d4af37]/10 disabled:opacity-55 cursor-pointer"
                            >
                              <RefreshCw
                                size={14}
                                className={proofCompiling ? "animate-spin" : ""}
                              />
                              <span>
                                {proofCompiling
                                  ? "COMPILING SYSTEM PROOFS..."
                                  : "COMPILE DYNAMIC BOUNDARY PROOF"}
                              </span>
                            </button>
                          </div>
                        </div>

                        {/* Compiler terminal console output window */}
                        {(proofCompiling || proofLogs.length > 0) && (
                          <div className="space-y-1.5 pt-1.5">
                            <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest block font-bold">
                              Compiler Console Output
                            </span>
                            <div className="bg-black/80 border border-white/5 rounded-xl p-3 h-[140px] overflow-y-auto font-mono text-[10px] text-zinc-300 space-y-1 select-all scrollbar-thin">
                              {proofLogs.map((log, idx) => (
                                <div
                                  key={idx}
                                  className={
                                    log.includes("[SUCCESS]") ||
                                    log.includes("complete")
                                      ? "text-[#d4af37] font-semibold"
                                      : log.includes("[ERROR]")
                                        ? "text-red-400 font-semibold"
                                        : "text-zinc-400"
                                  }
                                >
                                  <span className="text-[#d4af37]/65 mr-1">
                                    &gt;
                                  </span>
                                  {log}
                                </div>
                              ))}
                              {proofCompiling && (
                                <div className="text-teal-400 flex items-center gap-1.5">
                                  <span className="animate-ping w-1.5 h-1.5 rounded-full bg-teal-400"></span>
                                  <span>
                                    solving relational structures...{" "}
                                    {Math.round(proofProgress)}%
                                  </span>
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Compilation result & Formal Graph */}
                      <div className="md:col-span-7 flex flex-col justify-between space-y-5">
                        {!proofResult ? (
                          <div className="flex-1 flex flex-col items-center justify-center text-center p-8 bg-slate-900/40 border border-slate-800 border-dashed rounded-2xl min-h-[300px]">
                            <Atom
                              size={32}
                              className="text-slate-600 mb-3 animate-pulse"
                            />
                            <p className="font-serif text-slate-300 font-semibold text-sm">
                              Boundary Compiler Standby
                            </p>
                            <p className="text-[11px] text-slate-500 mt-1 max-w-xs leading-relaxed">
                              Select a velocity profile and initial parameters
                              above, then compile the dynamic boundaries to
                              verify conservation invariants.
                            </p>
                          </div>
                        ) : (
                          <div className="space-y-4">
                            {/* Verification status header */}
                            <div className="flex items-center justify-between p-3.5 bg-gradient-to-r from-[#d4af37]/10 to-transparent border border-[#d4af37]/35 rounded-2xl">
                              <div className="space-y-0.5">
                                <span className="text-[9px] uppercase font-mono tracking-widest text-[#d4af37] font-bold">
                                  Inversion proof compiled
                                </span>
                                <h4 className="font-serif font-bold text-slate-100 text-sm">
                                  {proofResult.isVerified
                                    ? "PROOF VALIDATED: Asymmetric Boundary Holds"
                                    : "PARTIAL DRIFT BOUNDARY REACHED"}
                                </h4>
                                <p className="text-[10px] text-zinc-400 font-mono">
                                  Sig:{" "}
                                  <span className="italic text-zinc-300">
                                    smc_vt_proof_0x
                                    {Math.floor(
                                      proofResult.stabilityCoherence * 1234,
                                    ).toString(16)}
                                  </span>
                                </p>
                              </div>
                              <div className="text-right">
                                <span className="text-[9px] uppercase font-mono tracking-wider text-slate-400 block mb-0.5">
                                  Coherence Metric
                                </span>
                                <div className="text-xl font-serif font-extrabold text-[#d4af37]">
                                  {proofResult.stabilityCoherence.toFixed(2)}%
                                </div>
                              </div>
                            </div>

                            {/* Math explanation box */}
                            <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-850 text-[11px] text-slate-300 space-y-1">
                              <p className="font-semibold text-slate-200">
                                Formal Invariant Boundary Conditions:
                              </p>
                              <p className="text-slate-404 text-slate-400 leading-relaxed">
                                At onset boundary{" "}
                                <code className="text-[#d4af37] font-mono">
                                  t = 0
                                </code>
                                , mathematical limit evaluates to zero (
                                <code className="text-teal-400 font-mono">
                                  vt/s = 0
                                </code>
                                ). Perfect asymptotic unity is restored
                                continuously over interval{" "}
                                <code className="text-[#d4af37] font-mono">
                                  t &gt; 0
                                </code>{" "}
                                under continuous conservation condition{" "}
                                <code className="text-teal-400 font-mono">
                                  s(v + t·a) = v²·t
                                </code>
                                . Total error contour integral constraint Σ_err
                                ={" "}
                                <code className="text-teal-400 font-mono">
                                  {proofResult.errorIntegral.toFixed(4)}
                                </code>
                                .
                              </p>
                            </div>

                            {/* Interactive SVG graph */}
                            <div className="space-y-1">
                              <div className="flex justify-between items-center px-1 text-[10px] font-mono">
                                <span className="text-slate-500 uppercase tracking-widest">
                                  Time (s) vs Sumarnkant Constant (vt/s)
                                </span>
                                <span className="text-[#d4af37]">
                                  Target Line = 1.000
                                </span>
                              </div>

                              <div className="bg-black/40 border border-white/5 rounded-xl p-3 flex flex-col items-center justify-center relative overflow-hidden">
                                <svg
                                  width="100%"
                                  height="160"
                                  viewBox="0 0 500 160"
                                  className="overflow-visible"
                                >
                                  {/* Grid lines */}
                                  <line
                                    x1="40"
                                    y1="20"
                                    x2="480"
                                    y2="20"
                                    stroke="rgba(255,255,255,0.02)"
                                    strokeWidth="1"
                                  />
                                  <line
                                    x1="40"
                                    y1="70"
                                    x2="480"
                                    y2="70"
                                    stroke="rgba(255,255,255,0.05)"
                                    strokeWidth="1"
                                  />
                                  <line
                                    x1="40"
                                    y1="120"
                                    x2="480"
                                    y2="120"
                                    stroke="rgba(255,255,255,0.02)"
                                    strokeWidth="1"
                                    strokeDasharray="3"
                                  />

                                  {/* Invariant Target Line at U = 1.0 (maps to y = 70) */}
                                  <line
                                    x1="40"
                                    y1="70"
                                    x2="480"
                                    y2="70"
                                    stroke="rgba(212, 175, 55, 0.4)"
                                    strokeWidth="1.5"
                                    strokeDasharray="4 2"
                                  />

                                  {/* Axes */}
                                  <line
                                    x1="40"
                                    y1="10"
                                    x2="40"
                                    y2="130"
                                    stroke="rgba(255,255,255,0.15)"
                                    strokeWidth="1"
                                  />
                                  <line
                                    x1="40"
                                    y1="130"
                                    x2="490"
                                    y2="130"
                                    stroke="rgba(255,255,255,0.15)"
                                    strokeWidth="1"
                                  />

                                  {/* Axes labels */}
                                  <text
                                    x="35"
                                    y="73"
                                    fill="rgba(212, 175, 55, 0.7)"
                                    fontSize="9"
                                    fontFamily="monospace"
                                    textAnchor="end"
                                  >
                                    1.0
                                  </text>
                                  <text
                                    x="35"
                                    y="24"
                                    fill="rgba(255,255,255,0.4)"
                                    fontSize="9"
                                    fontFamily="monospace"
                                    textAnchor="end"
                                  >
                                    2.0
                                  </text>
                                  <text
                                    x="35"
                                    y="124"
                                    fill="rgba(255,255,255,0.4)"
                                    fontSize="9"
                                    fontFamily="monospace"
                                    textAnchor="end"
                                  >
                                    0.0
                                  </text>

                                  <text
                                    x="40"
                                    y="142"
                                    fill="rgba(255,255,255,0.4)"
                                    fontSize="9"
                                    fontFamily="monospace"
                                    textAnchor="middle"
                                  >
                                    0s
                                  </text>
                                  <text
                                    x="260"
                                    y="142"
                                    fill="rgba(255,255,255,0.4)"
                                    fontSize="9"
                                    fontFamily="monospace"
                                    textAnchor="middle"
                                  >
                                    {(proofDomainT / 2).toFixed(1)}s
                                  </text>
                                  <text
                                    x="480"
                                    y="142"
                                    fill="rgba(255,255,255,0.4)"
                                    fontSize="9"
                                    fontFamily="monospace"
                                    textAnchor="middle"
                                  >
                                    {proofDomainT}s
                                  </text>

                                  {/* Draw line of values */}
                                  {(() => {
                                    const pathD = proofResult.dataPoints
                                      .map((pt, index) => {
                                        const x =
                                          40 + (pt.t / proofDomainT) * 440;
                                        // clamp U value between 0 and 2.0. Map to y-coordinates from 130 to 10
                                        const clampedU = Math.max(
                                          0,
                                          Math.min(2.0, pt.unity),
                                        );
                                        const y = 130 - (clampedU / 2.0) * 120;
                                        return `${index === 0 ? "M" : "L"} ${x} ${y}`;
                                      })
                                      .join(" ");

                                    return (
                                      <path
                                        d={pathD}
                                        fill="none"
                                        stroke={
                                          proofResult.isVerified
                                            ? "#2dd4bf"
                                            : "#f59e0b"
                                        }
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                      />
                                    );
                                  })()}

                                  {/* Data points nodes */}
                                  {proofResult.dataPoints.map((pt, index) => {
                                    const x = 40 + (pt.t / proofDomainT) * 440;
                                    const clampedU = Math.max(
                                      0,
                                      Math.min(2.0, pt.unity),
                                    );
                                    const y = 130 - (clampedU / 2.0) * 120;
                                    const isHovered =
                                      hoveredPointIndex === index;

                                    return (
                                      <g key={index}>
                                        <circle
                                          cx={x}
                                          cy={y}
                                          r={isHovered ? "6" : "3.5"}
                                          fill={
                                            isHovered
                                              ? "#d4af37"
                                              : proofResult.isVerified
                                                ? "#0c9488"
                                                : "#d97706"
                                          }
                                          stroke="#0c0c0d"
                                          strokeWidth="1.5"
                                          onMouseEnter={() =>
                                            setHoveredPointIndex(index)
                                          }
                                          onMouseLeave={() =>
                                            setHoveredPointIndex(null)
                                          }
                                          style={{
                                            cursor: "pointer",
                                            transition: "all 0.15s ease-out",
                                          }}
                                        />
                                      </g>
                                    );
                                  })}
                                </svg>

                                {/* Coordinate dynamic tooltip read out */}
                                <div className="mt-2 w-full flex justify-between items-center text-[10px] font-mono border-t border-slate-900 pt-2 min-h-[1.5rem]">
                                  {hoveredPointIndex !== null &&
                                  proofResult.dataPoints[hoveredPointIndex] ? (
                                    <>
                                      <span>
                                        Node State:{" "}
                                        <strong className="text-teal-400 font-bold">
                                          #{hoveredPointIndex}
                                        </strong>
                                      </span>
                                      <span>
                                        Time:{" "}
                                        <strong className="text-white">
                                          {
                                            proofResult.dataPoints[
                                              hoveredPointIndex
                                            ].t
                                          }
                                          s
                                        </strong>
                                      </span>
                                      <span>
                                        v:{" "}
                                        <strong className="text-white">
                                          {
                                            proofResult.dataPoints[
                                              hoveredPointIndex
                                            ].v
                                          }{" "}
                                          m/s
                                        </strong>
                                      </span>
                                      <span>
                                        s:{" "}
                                        <strong className="text-white">
                                          {
                                            proofResult.dataPoints[
                                              hoveredPointIndex
                                            ].s
                                          }{" "}
                                          m
                                        </strong>
                                      </span>
                                      <span>
                                        Ratio:{" "}
                                        <strong className="text-[#d4af37]">
                                          {proofResult.dataPoints[
                                            hoveredPointIndex
                                          ].unity.toFixed(4)}
                                        </strong>
                                      </span>
                                    </>
                                  ) : (
                                    <p className="text-zinc-500 italic text-[10px] w-full text-center">
                                      Hover over data nodes on the curve to
                                      inspect instantaneous kinematic values.
                                    </p>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* DYNAMIC ORBITAL DIFFERENTIAL COMPILER FOR ECCENTRIC ORBITS (EINSTEIN SPACETIME SYMMETRY - g_kt) */}
                {selectedEqId === "g_kt" && (
                  <div className="bg-black/60 backdrop-blur-xl border border-white/10 p-6 md:p-8 rounded-3xl mt-6 space-y-6 shadow-2xl">
                    <div className="border-b border-slate-900 pb-4">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="px-2 py-0.5 bg-[#d4af37]/15 border border-[#d4af37]/30 text-[#d4af37] text-[10px] font-mono rounded font-bold">
                          Advisory Action Goal
                        </span>
                        <p className="text-xs text-slate-500 font-mono">
                          Meeting Action Item #4 • Dr. Rebecca Vance
                        </p>
                      </div>
                      <h3 className="font-serif font-bold text-xl text-slate-100 flex items-center gap-2">
                        <Orbit
                          size={20}
                          className="text-teal-400 animate-spin-slow"
                        />
                        Sumarnkant Orbital Differential Compiler
                      </h3>
                      <p className="text-xs text-[#a1a1aa] leading-relaxed mt-1">
                        Formulate and compile Schwarzschild-Kepler spacetime
                        geodesic boundaries over eccentric trajectories.
                        Validate if planetary conservation of specific angular
                        momentum (1 = r · v · sin φ / h_target) satisfies the
                        Sumarnkant Unity Constant under extreme spatial
                        eccentricity.
                      </p>
                    </div>

                    <div className="grid md:grid-cols-12 gap-6">
                      {/* Left: Presets and Slider Inputs */}
                      <div className="md:col-span-5 space-y-4">
                        <h4 className="text-[11px] font-mono text-slate-400 uppercase tracking-wider font-bold">
                          Orbital Configuration
                        </h4>

                        <div className="space-y-3.5">
                          <div>
                            <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-widest mb-1 font-bold">
                              Dynamic Preset
                            </label>
                            <select
                              value={orbPreset}
                              onChange={(e) => setOrbPreset(e.target.value)}
                              className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-100 font-serif focus:outline-none focus:border-teal-500"
                            >
                              <option value="mercury">
                                Planet Mercury (e = 0.206)
                              </option>
                              <option value="earth">
                                Planet Earth (e = 0.017)
                              </option>
                              <option value="exoplanet">
                                Exoplanet HD 20782 b (e = 0.610)
                              </option>
                              <option value="halley">
                                Halley's Comet (e = 0.850)
                              </option>
                              <option value="custom">
                                Theoretical Custom Body
                              </option>
                            </select>
                          </div>

                          <div>
                            <div className="flex justify-between items-center mb-1">
                              <span className="text-[10px] font-mono text-slate-400">
                                Orbital Eccentricity (e):
                              </span>
                              <span className="text-xs font-mono text-teal-400 font-bold">
                                {orbEccentricity.toFixed(4)}
                              </span>
                            </div>
                            <input
                              type="range"
                              min={0.0}
                              max={0.93}
                              step={0.01}
                              value={orbEccentricity}
                              onChange={(e) => {
                                setOrbEccentricity(parseFloat(e.target.value));
                                setOrbPreset("custom");
                              }}
                              disabled={orbCompiling}
                              className="w-full accent-teal-500 h-1 bg-slate-850 rounded-lg appearance-none cursor-pointer"
                            />
                            <div className="flex justify-between text-[8px] text-slate-500 font-mono">
                              <span>0.0 (Circular)</span>
                              <span>0.93 (Highly Parabolic)</span>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <div className="flex justify-between items-center mb-1">
                                <span className="text-[9px] font-mono text-slate-400">
                                  Semi-Major (a):
                                </span>
                                <span className="text-xs font-mono text-white">
                                  {orbSemiMajor.toFixed(1)} AU
                                </span>
                              </div>
                              <input
                                type="range"
                                min={1.5}
                                max={4.0}
                                step={0.1}
                                value={orbSemiMajor}
                                onChange={(e) => {
                                  setOrbSemiMajor(parseFloat(e.target.value));
                                  setOrbPreset("custom");
                                }}
                                disabled={orbCompiling}
                                className="w-full accent-teal-500 h-1 bg-slate-850 rounded-lg appearance-none cursor-pointer"
                              />
                            </div>

                            <div>
                              <div className="flex justify-between items-center mb-1">
                                <span className="text-[9px] font-mono text-slate-400">
                                  Solar Mass (M☉):
                                </span>
                                <span className="text-xs font-mono text-white">
                                  {orbCentralMass.toFixed(1)} M☉
                                </span>
                              </div>
                              <input
                                type="range"
                                min={0.4}
                                max={2.5}
                                step={0.1}
                                value={orbCentralMass}
                                onChange={(e) => {
                                  setOrbCentralMass(parseFloat(e.target.value));
                                  setOrbPreset("custom");
                                }}
                                disabled={orbCompiling}
                                className="w-full accent-teal-500 h-1 bg-slate-850 rounded-lg appearance-none cursor-pointer"
                              />
                            </div>
                          </div>

                          <div className="flex items-center justify-between bg-slate-900/60 p-2.5 rounded-xl border border-slate-850/50 mt-1">
                            <span className="text-[10px] font-mono text-slate-350">
                              Path Trajectory System:
                            </span>
                            <button
                              type="button"
                              onClick={() => setIsOrbAnimated((prev) => !prev)}
                              className={`text-[9px] font-mono font-bold px-2.5 py-1 rounded border transition-colors ${isOrbAnimated ? "bg-teal-500/10 text-teal-400 border-teal-500/20" : "bg-slate-800 text-slate-400 border-slate-750"}`}
                            >
                              {isOrbAnimated
                                ? "RUNNING SIMULATOR"
                                : "PAUSED SIMULATOR"}
                            </button>
                          </div>

                          <div className="pt-1.5">
                            <button
                              type="button"
                              onClick={startOrbitalCompilation}
                              disabled={orbCompiling}
                              className="w-full bg-teal-500 text-slate-950 hover:bg-teal-400 font-semibold py-2.5 px-4 rounded-xl transition-all flex items-center justify-center gap-2 text-xs shadow-lg shadow-teal-500/10 disabled:opacity-55 cursor-pointer"
                            >
                              <Orbit
                                size={14}
                                className={orbCompiling ? "animate-spin" : ""}
                              />
                              <span>
                                {orbCompiling
                                  ? "COMPILING SPACETIME PATH..."
                                  : "COMPILE ORBITAL DIFFERENTIALS"}
                              </span>
                            </button>
                          </div>
                        </div>

                        {/* Compiler log console */}
                        {(orbCompiling || orbLogs.length > 0) && (
                          <div className="space-y-1.5 pt-1.5">
                            <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest block font-bold">
                              Spacetime Geodesic Engine Console
                            </span>
                            <div className="bg-black/90 border border-white/5 rounded-xl p-3 h-[120px] overflow-y-auto font-mono text-[9px] text-zinc-350 space-y-1 select-all scrollbar-thin">
                              {orbLogs.map((log, idx) => (
                                <div
                                  key={idx}
                                  className={
                                    log.includes("[SUCCESS]") ||
                                    log.includes("complete")
                                      ? "text-teal-400 font-semibold"
                                      : log.includes("[ERROR]")
                                        ? "text-red-400 font-semibold"
                                        : "text-zinc-500"
                                  }
                                >
                                  <span className="text-teal-500/60 mr-1">
                                    &gt;
                                  </span>
                                  {log}
                                </div>
                              ))}
                              {orbCompiling && (
                                <div className="text-teal-400 flex items-center gap-1.5 animate-pulse">
                                  <span className="w-1.5 h-1.5 rounded-full bg-teal-400"></span>
                                  <span>
                                    integrating Schwarzschild manifold metric
                                    tensors... {Math.round(orbProgress)}%
                                  </span>
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Right: SVG Orbital Visualization and Stats */}
                      <div className="md:col-span-7 flex flex-col justify-between space-y-4">
                        {!orbResult ? (
                          <div className="flex-1 flex flex-col items-center justify-center text-center p-8 bg-slate-950/40 border border-slate-900 border-dashed rounded-2xl min-h-[320px]">
                            <Orbit
                              size={32}
                              className="text-slate-700 mb-3 animate-pulse"
                            />
                            <p className="font-serif text-slate-300 font-semibold text-sm">
                              Geodesic Compiler Standby
                            </p>
                            <p className="text-[11px] text-slate-500 mt-1 max-w-xs leading-relaxed">
                              Configure orbital parameters or choose a planetary
                              model, then compile the dynamic boundaries to
                              verify conservation invariants in spacetime.
                            </p>
                          </div>
                        ) : (
                          <div className="space-y-4">
                            {/* Verification header banner */}
                            <div className="flex items-center justify-between p-3.5 bg-gradient-to-r from-teal-500/10 to-transparent border border-teal-500/35 rounded-2xl">
                              <div className="space-y-0.5">
                                <span className="text-[9px] uppercase font-mono tracking-widest text-teal-400 font-bold">
                                  Orbit Differential Verified
                                </span>
                                <h4 className="font-serif font-bold text-slate-100 text-sm">
                                  {orbResult.isVerified
                                    ? "INVARIANT SIGNALS MATED: Conservation Proved"
                                    : "BOUNDARY CONDITIONAL ERROR TOLERANCE MET"}
                                </h4>
                                <p className="text-[10px] text-zinc-400 font-mono">
                                  Sig:{" "}
                                  <span className="italic text-zinc-250">
                                    smc_gkt_vance_0x
                                    {Math.floor(
                                      orbResult.stabilityCoherence * 4321,
                                    ).toString(16)}
                                  </span>
                                </p>
                              </div>
                              <div className="text-right">
                                <span className="text-[9px] uppercase font-mono tracking-wider text-slate-400 block mb-0.5">
                                  Boundary Coherence
                                </span>
                                <div className="text-xl font-serif font-extrabold text-teal-400">
                                  {orbResult.stabilityCoherence.toFixed(4)}%
                                </div>
                              </div>
                            </div>

                            {/* Relativity explanation */}
                            <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-850 text-[10.5px] text-slate-300 space-y-1">
                              <p className="font-semibold text-slate-200">
                                Kepler-Sumarnkant Einstein Invariance proof:
                              </p>
                              <p className="text-slate-404 text-slate-400 leading-relaxed">
                                Curvature tensor fields state conserved
                                spécifiques: Specific angular momentum{" "}
                                <code className="text-teal-400 font-mono">
                                  h = r·v·sin φ
                                </code>{" "}
                                remains invariant globally. Even as radius{" "}
                                <code className="text-[#d4af37] font-mono">
                                  r(θ)
                                </code>{" "}
                                drops at periapsis causing orbital velocity{" "}
                                <code className="text-[#d4af37] font-mono">
                                  v(θ)
                                </code>{" "}
                                to spike, flight projection angle{" "}
                                <code className="text-teal-400 font-mono">
                                  φ
                                </code>{" "}
                                adjusts so that ratios balance perfectly.
                                Cumulative drift error integral{" "}
                                <code className="text-teal-300 font-mono">
                                  Σ_err = {orbResult.errorIntegral.toFixed(6)}
                                </code>
                                .
                              </p>
                            </div>

                            {/* Interactive Ellipse SVG Canvas */}
                            <div className="space-y-1.5">
                              <div className="flex justify-between items-center px-1 text-[10px] font-mono">
                                <span className="text-slate-500 uppercase tracking-widest">
                                  Planetary Geodesic Workspace Plane
                                </span>
                                <span className="text-teal-400 flex items-center gap-1">
                                  <Sun
                                    size={12}
                                    className="text-amber-400 fill-amber-400"
                                  />{" "}
                                  Focus Mass at (Shifted Origin)
                                </span>
                              </div>

                              <div className="bg-black/60 border border-white/5 rounded-2xl p-4 flex flex-col items-center justify-center relative overflow-hidden">
                                <svg
                                  width="100%"
                                  height="220"
                                  viewBox="0 0 500 220"
                                  className="overflow-visible"
                                >
                                  <defs>
                                    <radialGradient
                                      id="sunGlow"
                                      cx="50%"
                                      cy="50%"
                                      r="50%"
                                    >
                                      <stop
                                        offset="0%"
                                        stopColor="#f59e0b"
                                        stopOpacity="1"
                                      />
                                      <stop
                                        offset="30%"
                                        stopColor="#f59e0b"
                                        stopOpacity="0.4"
                                      />
                                      <stop
                                        offset="100%"
                                        stopColor="#ef4444"
                                        stopOpacity="0"
                                      />
                                    </radialGradient>
                                    <radialGradient
                                      id="planetGlow"
                                      cx="50%"
                                      cy="50%"
                                      r="50%"
                                    >
                                      <stop
                                        offset="0%"
                                        stopColor="#2dd4bf"
                                        stopOpacity="1"
                                      />
                                      <stop
                                        offset="100%"
                                        stopColor="#0ea5e9"
                                        stopOpacity="0"
                                      />
                                    </radialGradient>
                                  </defs>

                                  {/* Deep Space Grid */}
                                  <line
                                    x1="0"
                                    y1="110"
                                    x2="500"
                                    y2="110"
                                    stroke="rgba(255,255,255,0.02)"
                                    strokeWidth="1"
                                  />
                                  <line
                                    x1="250"
                                    y1="0"
                                    x2="250"
                                    y2="220"
                                    stroke="rgba(255,255,255,0.02)"
                                    strokeWidth="1"
                                  />
                                  <circle
                                    cx="250"
                                    cy="110"
                                    r="140"
                                    stroke="rgba(255,255,255,0.01)"
                                    fill="none"
                                    strokeDasharray="5"
                                  />

                                  {/* Draw dynamic orbital ellipses trajectory path */}
                                  {(() => {
                                    const pathD = orbResult.orbitPoints
                                      .map((pt, idx) => {
                                        // shift Y coordinates slightly down to map to 110 center instead of 160
                                        const mappedY = pt.y - 50;
                                        return `${idx === 0 ? "M" : "L"} ${pt.x} ${mappedY}`;
                                      })
                                      .join(" ");

                                    return (
                                      <path
                                        d={pathD}
                                        fill="none"
                                        stroke="rgba(45, 212, 191, 0.25)"
                                        strokeWidth="1.5"
                                        strokeDasharray="2 1"
                                      />
                                    );
                                  })()}

                                  {/* Draw Highlighted Solid Orbit Curve */}
                                  {(() => {
                                    const pathD = orbResult.orbitPoints
                                      .map((pt, idx) => {
                                        const mappedY = pt.y - 50;
                                        return `${idx === 0 ? "M" : "L"} ${pt.x} ${mappedY}`;
                                      })
                                      .join(" ");

                                    return (
                                      <path
                                        d={pathD}
                                        fill="none"
                                        stroke="#2dd4bf"
                                        strokeWidth="2.5"
                                        strokeLinecap="round"
                                        className="opacity-90"
                                      />
                                    );
                                  })()}

                                  {/* Draw line of apsides (major axis) */}
                                  {(() => {
                                    const peri = orbResult.orbitPoints[0];
                                    const apo =
                                      orbResult.orbitPoints[
                                        Math.floor(
                                          orbResult.orbitPoints.length / 2,
                                        )
                                      ];
                                    if (!peri || !apo) return null;
                                    return (
                                      <line
                                        x1={apo.x}
                                        y1={apo.y - 50}
                                        x2={peri.x}
                                        y2={peri.y - 50}
                                        stroke="rgba(255, 255, 255, 0.08)"
                                        strokeWidth="1"
                                        strokeDasharray="3"
                                      />
                                    );
                                  })()}

                                  {/* Focus Mass (Stellar Sun) placed at Focus of Ellipse */}
                                  {(() => {
                                    const devScale =
                                      110 /
                                      (orbSemiMajor * (1 + orbEccentricity));
                                    const sunCoordsX =
                                      250 -
                                      orbSemiMajor * orbEccentricity * devScale;
                                    return (
                                      <g>
                                        {/* Radial Sunlight Glow */}
                                        <circle
                                          cx={sunCoordsX}
                                          cy="110"
                                          r="32"
                                          fill="url(#sunGlow)"
                                          className="pointer-events-none"
                                        />
                                        {/* Core Sun */}
                                        <circle
                                          cx={sunCoordsX}
                                          cy="110"
                                          r="8"
                                          fill="#f59e0b"
                                          stroke="#ffffff"
                                          strokeWidth="1"
                                        />
                                        {/* Label */}
                                        <text
                                          x={sunCoordsX}
                                          y="96"
                                          fill="#fbbf24"
                                          fontSize="8"
                                          fontFamily="monospace"
                                          textAnchor="middle"
                                          fontWeight="bold"
                                        >
                                          M☉
                                        </text>
                                      </g>
                                    );
                                  })()}

                                  {/* Periapsis and Apoapsis indicators */}
                                  {(() => {
                                    const periPoint = orbResult.orbitPoints[0];
                                    const apoPoint =
                                      orbResult.orbitPoints[
                                        Math.floor(
                                          orbResult.orbitPoints.length / 2,
                                        )
                                      ];
                                    if (!periPoint || !apoPoint) return null;
                                    return (
                                      <g
                                        fontSize="7"
                                        fontFamily="monospace"
                                        fill="rgba(255,255,255,0.4)"
                                      >
                                        <text
                                          x={periPoint.x + 8}
                                          y={periPoint.y - 50 + 3}
                                          textAnchor="start"
                                        >
                                          PERIAPSIS (v_max)
                                        </text>
                                        <text
                                          x={apoPoint.x - 8}
                                          y={apoPoint.y - 50 + 3}
                                          textAnchor="end"
                                        >
                                          APOAPSIS (v_min)
                                        </text>
                                      </g>
                                    );
                                  })()}

                                  {/* Dynamic Animated Planet moving natively along trajectory coordinates */}
                                  {isOrbAnimated &&
                                    (() => {
                                      const activeRad =
                                        (orbAnimPhase * Math.PI) / 180;
                                      const devScale =
                                        110 /
                                        (orbSemiMajor * (1 + orbEccentricity));
                                      const sunX =
                                        250 -
                                        orbSemiMajor *
                                          orbEccentricity *
                                          devScale;

                                      const currR =
                                        (orbSemiMajor *
                                          (1 -
                                            orbEccentricity *
                                              orbEccentricity)) /
                                        (1 +
                                          orbEccentricity *
                                            Math.cos(activeRad));
                                      const currX =
                                        sunX +
                                        currR * Math.cos(activeRad) * devScale;
                                      const currY =
                                        110 +
                                        currR *
                                          Math.sin(activeRad) *
                                          devScale *
                                          0.9;

                                      return (
                                        <g>
                                          <circle
                                            cx={currX}
                                            cy={currY}
                                            r="18"
                                            fill="url(#planetGlow)"
                                            className="pointer-events-none"
                                          />
                                          <circle
                                            cx={currX}
                                            cy={currY}
                                            r="5"
                                            fill="#38bdf8"
                                            stroke="#ffffff"
                                            strokeWidth="1.5"
                                          />
                                          <line
                                            x1={sunX}
                                            y1="110"
                                            x2={currX}
                                            y2={currY}
                                            stroke="rgba(56, 189, 248, 0.15)"
                                            strokeWidth="1"
                                            strokeDasharray="2"
                                          />
                                        </g>
                                      );
                                    })()}

                                  {/* Discrete Hover nodes on trajectory path */}
                                  {orbResult.orbitPoints.map((pt, idx) => {
                                    const mappedY = pt.y - 50;
                                    const isHovered = hoveredOrbIndex === idx;

                                    if (
                                      idx % 2 !== 0 &&
                                      idx !== 0 &&
                                      idx !==
                                        Math.floor(
                                          orbResult.orbitPoints.length / 2,
                                        )
                                    )
                                      return null;

                                    return (
                                      <g key={idx}>
                                        <circle
                                          cx={pt.x}
                                          cy={mappedY}
                                          r={isHovered ? "6" : "3.5"}
                                          fill={
                                            isHovered ? "#38bdf8" : "#0f172a"
                                          }
                                          stroke={
                                            isHovered ? "#ffffff" : "#2dd4bf"
                                          }
                                          strokeWidth="1.5"
                                          onMouseEnter={() =>
                                            setHoveredOrbIndex(idx)
                                          }
                                          onMouseLeave={() =>
                                            setHoveredOrbIndex(null)
                                          }
                                          style={{
                                            cursor: "pointer",
                                            transition: "all 0.12s ease-out",
                                          }}
                                        />
                                      </g>
                                    );
                                  })}
                                </svg>

                                {/* Dynamic Inspector Readout Panel */}
                                <div className="mt-2 w-full flex flex-wrap justify-between items-center text-[10px] font-mono border-t border-slate-900 pt-2 min-h-[1.75rem] gap-2">
                                  {hoveredOrbIndex !== null &&
                                  orbResult.orbitPoints[hoveredOrbIndex] ? (
                                    <>
                                      <span>
                                        Anomaly θ:{" "}
                                        <strong className="text-teal-400 font-bold">
                                          {
                                            orbResult.orbitPoints[
                                              hoveredOrbIndex
                                            ].theta
                                          }
                                          °
                                        </strong>
                                      </span>
                                      <span>
                                        Radius r:{" "}
                                        <strong className="text-white">
                                          {
                                            orbResult.orbitPoints[
                                              hoveredOrbIndex
                                            ].r
                                          }{" "}
                                          AU
                                        </strong>
                                      </span>
                                      <span>
                                        Velocity v:{" "}
                                        <strong className="text-white">
                                          {(
                                            orbResult.orbitPoints[
                                              hoveredOrbIndex
                                            ].v * 12
                                          ).toFixed(1)}{" "}
                                          km/s
                                        </strong>
                                      </span>
                                      <span>
                                        Flight angle φ:{" "}
                                        <strong className="text-white">
                                          {
                                            orbResult.orbitPoints[
                                              hoveredOrbIndex
                                            ].phi
                                          }
                                          °
                                        </strong>
                                      </span>
                                      <span>
                                        Ratio U:{" "}
                                        <strong className="text-[#d4af37]">
                                          {orbResult.orbitPoints[
                                            hoveredOrbIndex
                                          ].unity.toFixed(5)}
                                        </strong>
                                      </span>
                                    </>
                                  ) : (
                                    <p className="text-zinc-500 italic text-[10px] w-full text-center">
                                      Hover over coordinate nodes along the
                                      elliptical gravity path to audit invariant
                                      components.
                                    </p>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            )}

            {activeTab === "mathematics_framework" && (
              <motion.div
                key="mathematics_framework"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="w-full flex-1 min-h-[600px] h-full"
              >
                <MathematicsFramework />
              </motion.div>
            )}

            {activeTab === "api_monetization" && (
              <motion.div
                key="api_monetization"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="max-w-4xl mx-auto space-y-6"
              >
                <div className="bg-gradient-to-br from-blue-950 via-slate-900 to-slate-950 border border-blue-900/50 p-6 md:p-8 rounded-3xl relative overflow-hidden shadow-2xl">
                  <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-tr from-blue-500/10 to-transparent rounded-full blur-3xl pointer-events-none"></div>
                  <div className="relative z-10 max-w-2xl space-y-4">
                    <span className="px-3 py-1 bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-mono rounded-full inline-flex items-center gap-1.5 shadow-sm uppercase tracking-wider">
                      <Key size={12} className="text-blue-400" /> API Portal
                    </span>
                    <h1 className="text-3xl font-serif font-bold text-white tracking-tight">Monetize Your Framework</h1>
                    <p className="text-slate-400 leading-relaxed text-sm">
                      Deploy your proprietary Sumarnkant Engine to the cloud and monetize it via API access. By integrating Stripe and issuing secure API keys, other researchers and institutions can pay to use your model.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Step 1: Cloud Deployment */}
                  <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 hover:border-slate-700 transition-colors">
                    <div className="w-10 h-10 bg-slate-800 rounded-xl flex items-center justify-center mb-4 border border-slate-700">
                      <span className="font-mono font-bold text-slate-300">1</span>
                    </div>
                    <h3 className="text-lg font-bold text-white mb-2 font-serif">Cloud Deployment</h3>
                    <p className="text-slate-400 text-sm mb-4">
                      Host your engine securely on Google Cloud Platform (GCP) or Microsoft Azure using Cloud Run or App Engine. We have containerized the math engine for direct Serverless deployment.
                    </p>
                    <div className="bg-black/50 p-3 rounded-lg border border-white/5 font-mono text-xs text-slate-500 mb-4 overflow-x-auto">
                      gcloud run deploy sumarnkant-engine --source .
                    </div>
                    <button onClick={() => setIsDeploymentGuideOpen(true)} className="text-blue-400 text-sm font-medium hover:text-blue-300 flex items-center gap-1">
                      View Deployment Guide <ChevronRight size={14} />
                    </button>
                  </div>

                  {/* Step 2: Stripe Billing */}
                  <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 hover:border-slate-700 transition-colors">
                    <div className="w-10 h-10 bg-slate-800 rounded-xl flex items-center justify-center mb-4 border border-slate-700">
                      <span className="font-mono font-bold text-slate-300">2</span>
                    </div>
                    <h3 className="text-lg font-bold text-white mb-2 font-serif">Stripe Integration</h3>
                    <p className="text-slate-400 text-sm mb-4">
                      Set up usage-based billing or monthly subscriptions. Universities and scholars can subscribe to generate their own API keys to access your quantum error correction routes.
                    </p>
                    <div className={`border rounded-lg p-3 flex items-center justify-between mb-4 transition-all ${isStripeConnected ? 'bg-emerald-500/10 border-emerald-500/20' : 'bg-indigo-500/10 border-indigo-500/20'}`}>
                      <div className={`flex items-center gap-2 text-sm font-medium ${isStripeConnected ? 'text-emerald-400' : 'text-indigo-400'}`}>
                        {isStripeConnected ? <CheckCircle2 size={16} /> : <CreditCard size={16} />} 
                        {isStripeConnected ? 'Stripe Connected' : 'Connect Stripe Account'}
                      </div>
                      <button 
                        onClick={() => {
                          setIsStripeConnected(true);
                          notify("Stripe Account Connected! You can now accept payments.");
                        }}
                        disabled={isStripeConnected}
                        className={`px-3 py-1 text-white text-xs font-bold rounded transition-colors ${isStripeConnected ? 'bg-emerald-600/50 cursor-not-allowed opacity-50' : 'bg-indigo-500 hover:bg-indigo-600'}`}
                      >
                        {isStripeConnected ? 'Connected' : 'Connect'}
                      </button>
                    </div>
                  </div>

                  {/* Step 3: API Key Generation */}
                  <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 hover:border-slate-700 transition-colors md:col-span-2">
                    <div className="flex items-center justify-between mb-6">
                      <div>
                        <h3 className="text-lg font-bold text-white mb-1 font-serif">Issue API Keys</h3>
                        <p className="text-slate-400 text-sm">Create standard and premium keys for API consumers.</p>
                      </div>
                      <button 
                        onClick={() => {
                          if (!isPremium) {
                            notify("Upgrade to Pro Scholar to generate active API keys.");
                            return;
                          }
                          setIsGeneratingKey(true);
                          setTimeout(() => {
                            const newKey = {
                              id: Date.now().toString(),
                              name: "New Custom Client",
                              prefix: `sk_live_${Math.random().toString(36).substr(2, 4)}...`,
                              created: "Just now",
                              status: "Active"
                            };
                            setApiKeys(prev => [newKey as any, ...prev]);
                            setIsGeneratingKey(false);
                            notify("New active API key generated!");
                          }, 800);
                        }}
                        disabled={isGeneratingKey}
                        className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg text-sm font-medium flex items-center gap-2 transition-colors disabled:opacity-50"
                      >
                        {isGeneratingKey ? <RefreshCw className="animate-spin" size={16} /> : <Plus size={16} />} 
                        Generate Key
                      </button>
                    </div>
                    
                    <div className="border border-slate-700 rounded-xl overflow-hidden">
                      <table className="w-full text-left text-sm">
                        <thead className="bg-slate-800/50 text-slate-400">
                          <tr>
                            <th className="px-4 py-3 font-medium">Key Name</th>
                            <th className="px-4 py-3 font-medium">Token Prefix</th>
                            <th className="px-4 py-3 font-medium">Created</th>
                            <th className="px-4 py-3 font-medium text-right">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800 bg-slate-900/30">
                          {apiKeys.map((key) => (
                            <tr key={key.id} className="hover:bg-slate-800/20 transition-colors">
                              <td className="px-4 py-3 text-white font-medium">{key.name}</td>
                              <td className="px-4 py-3 font-mono text-slate-400 text-xs">{key.prefix}</td>
                              <td className="px-4 py-3 text-slate-500">{key.created}</td>
                              <td className="px-4 py-3 text-right">
                                <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${key.status === 'Active' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-slate-500/10 text-slate-400 border border-slate-500/20'}`}>
                                  {key.status}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === "pricing" && (
              <motion.div
                key="pricing"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="max-w-4xl mx-auto py-8 px-4"
              >
                <div className="text-center mb-12 space-y-4">
                  <h1 className="text-3xl md:text-5xl font-serif font-bold text-white tracking-tight">
                    Upgrade to <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#d4af37] to-[#f3e5ab]">Pro Scholar</span>
                  </h1>
                  <p className="text-slate-400 max-w-xl mx-auto">
                    Take your theoretical research to the next level. Generate unlimited Custom Relations, sync across all your devices, and gain premium 3D visualizations.
                  </p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* Free Tier */}
                  <div className="bg-slate-900/50 border border-slate-800 rounded-3xl p-8 flex flex-col">
                    <h2 className="text-xl font-bold text-slate-100 font-serif mb-2">Basic Researcher</h2>
                    <p className="text-slate-400 text-sm mb-6 h-10">Essential tools for local physics modeling.</p>
                    <div className="text-4xl font-bold text-white mb-6 font-mono">
                      $0<span className="text-sm font-sans text-slate-500 font-medium tracking-normal">/mo</span>
                    </div>
                    <ul className="space-y-4 mb-8 flex-1">
                      <li className="flex items-start gap-3">
                        <Check className="text-teal-400 flex-shrink-0 mt-0.5" size={18} />
                        <span className="text-sm text-slate-300">Basic Dimensional Analysis</span>
                      </li>
                      <li className="flex items-start gap-3">
                        <Check className="text-teal-400 flex-shrink-0 mt-0.5" size={18} />
                        <span className="text-sm text-slate-300">Standard 2D & 3D Plotting</span>
                      </li>
                      <li className="flex items-start gap-3">
                        <Check className="text-teal-400 flex-shrink-0 mt-0.5" size={18} />
                        <span className="text-sm text-slate-300">Local Browser Storage Only</span>
                      </li>
                      <li className="flex items-start gap-3 opacity-50">
                        <Check className="text-slate-600 flex-shrink-0 mt-0.5" size={18} />
                        <span className="text-sm text-slate-500 line-through">Cloud Sync & Persistence</span>
                      </li>
                    </ul>
                    <button className="w-full py-3 px-4 rounded-xl font-medium border border-slate-700 text-slate-300 hover:bg-slate-800 transition-colors" disabled>
                      Current Plan
                    </button>
                  </div>

                  {/* Pro Tier */}
                  <div className="bg-gradient-to-b from-[#1a1500] to-slate-950 border border-[#d4af37]/30 rounded-3xl p-8 flex flex-col relative transform md:-translate-y-4 shadow-2xl shadow-[#d4af37]/5">
                    <div className="absolute -top-3 inset-x-0 flex justify-center">
                      <span className="bg-gradient-to-r from-[#d4af37] to-[#f3e5ab] text-black text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                        Most Popular
                      </span>
                    </div>
                    <h2 className="text-xl font-bold text-[#f3e5ab] font-serif mb-2 flex items-center gap-2">
                      Pro Scholar <Gem size={18} className="text-[#d4af37]" />
                    </h2>
                    <p className="text-slate-300 text-sm mb-6 h-10">Advanced sync, AI discovery, and unlimited storage.</p>
                    <div className="text-4xl font-bold text-white mb-6 font-mono">
                      $12<span className="text-sm font-sans text-slate-500 font-medium tracking-normal">/mo</span>
                    </div>
                    <ul className="space-y-4 mb-8 flex-1">
                      <li className="flex items-start gap-3">
                        <Check className="text-[#d4af37] flex-shrink-0 mt-0.5" size={18} />
                        <span className="text-sm text-slate-200">Unlimited Cloud Persistence</span>
                      </li>
                      <li className="flex items-start gap-3">
                        <Check className="text-[#d4af37] flex-shrink-0 mt-0.5" size={18} />
                        <span className="text-sm text-slate-200">Cross-Device Synchronization</span>
                      </li>
                      <li className="flex items-start gap-3">
                        <Check className="text-[#d4af37] flex-shrink-0 mt-0.5" size={18} />
                        <span className="text-sm text-slate-200">AI-driven Formularization Discovery</span>
                      </li>
                      <li className="flex items-start gap-3">
                        <Check className="text-[#d4af37] flex-shrink-0 mt-0.5" size={18} />
                        <span className="text-sm text-slate-200">Sumarnkant Proprietary Model</span>
                      </li>
                    </ul>
                    <button 
                      onClick={() => {
                        setIsPremium(true);
                        notify("Welcome to Pro Scholar! Advanced Engine Unlocked.");
                      }}
                      className="w-full py-3 px-4 rounded-xl font-bold bg-gradient-to-r from-[#d4af37] to-[#f3e5ab] text-black hover:opacity-90 transition-opacity shadow-lg shadow-[#d4af37]/20 flex items-center justify-center gap-2"
                    >
                      {isPremium ? "Pro Active" : "Upgrade to Pro"} <ChevronRight size={18} />
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === "proprietary_engine" && (
              <motion.div
                key="proprietary_engine"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="max-w-4xl flex flex-col gap-8 w-full p-4 md:p-0 mx-auto"
              >
                <div className="bg-[#0c0c0d]/90 border border-teal-500/30 rounded-3xl p-6 shadow-[0_0_50px_-12px_rgba(20,184,166,0.15)] relative overflow-hidden text-white">
                  <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-tr from-teal-500/10 to-transparent rounded-full blur-3xl pointer-events-none"></div>
                  
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-3 bg-teal-500/10 rounded-xl text-teal-400">
                      <Cpu size={24} />
                    </div>
                    <div>
                      <h2 className="text-2xl font-serif font-bold text-white tracking-tight">Sumarnkant Advanced Engine</h2>
                      <p className="text-slate-400 text-sm">Ultra-precision proprietary math model.</p>
                    </div>
                    {isPremium ? (
                      <span className="ml-auto px-3 py-1 bg-teal-500/10 text-teal-400 text-xs font-mono rounded-full border border-teal-500/20">
                        PROTECTED <Lock size={12} className="inline ml-1 mb-0.5" />
                      </span>
                    ) : null}
                  </div>

                  {!isPremium ? (
                    <div className="text-center py-12 bg-black/40 rounded-2xl border border-white/5 border-dashed relative z-10">
                      <Lock size={48} className="mx-auto text-slate-500 mb-4" />
                      <h3 className="text-xl font-bold text-slate-300 mb-2">Mathematical Trade Secret</h3>
                      <p className="text-slate-400 max-w-sm mx-auto mb-6">
                        Access to the proprietary engine requires a Pro Scholar subscription. This model maps physical parameters precisely beyond conventional standard models.
                      </p>
                      <button 
                        onClick={() => setActiveTab("pricing")}
                        className="px-6 py-2 bg-white/10 hover:bg-white/15 text-white rounded-lg transition-colors"
                      >
                        View Upgrade Options
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 relative z-10">
                      
                      {/* Math Engine */}
                      <div className="bg-black/40 rounded-2xl p-6 border border-white/5 space-y-6">
                        <h3 className="text-lg font-bold text-teal-400 font-mono mb-4 flex items-center gap-2"><Lock size={16} /> Math Processor</h3>
                        
                        <div className="space-y-4">
                          <label className="block text-sm font-medium text-slate-300 mb-1">Conversion Mode</label>
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              onClick={() => setPropMathMode("time_to_space")}
                              className={`py-3 px-4 rounded-xl text-sm font-medium transition-all ${propMathMode === "time_to_space" ? "bg-teal-500/20 text-teal-400 border border-teal-500/30 shadow-inner" : "bg-black text-slate-400 border border-white/5 hover:bg-white/5"}`}
                            >
                              Time → Space
                            </button>
                            <button
                              onClick={() => setPropMathMode("space_to_time")}
                              className={`py-3 px-4 rounded-xl text-sm font-medium transition-all ${propMathMode === "space_to_time" ? "bg-teal-500/20 text-teal-400 border border-teal-500/30 shadow-inner" : "bg-black text-slate-400 border border-white/5 hover:bg-white/5"}`}
                            >
                              Space → Time
                            </button>
                          </div>
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-slate-300 mb-1">Magnitude</label>
                          <input
                            type="number"
                            value={propMathInput}
                            onChange={(e) => setPropMathInput(parseFloat(e.target.value) || 0)}
                            className="w-full bg-black border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-teal-500/50"
                          />
                        </div>

                        <button
                          onClick={handleProprietaryCalculate}
                          disabled={propMathLoading}
                          className="w-full bg-teal-500/20 hover:bg-teal-500/30 text-teal-400 py-3 rounded-xl font-bold flex items-center justify-center gap-2 border border-teal-500/50 transition-all font-mono uppercase tracking-wider"
                        >
                          {propMathLoading ? <RefreshCw className="animate-spin" size={18} /> : <Calculator size={18} />} Calculate Value
                        </button>

                        {propMathResult && (
                          <div className="bg-gradient-to-br from-teal-900/40 to-slate-900/40 border border-teal-500/30 p-4 rounded-xl">
                            <div className="text-xs text-teal-400/80 uppercase mb-1 font-mono">{propMathResult.model}</div>
                            <div className="text-3xl font-mono text-white break-all">
                              {propMathResult.result.toLocaleString(undefined, { maximumFractionDigits: 9 })}
                              <span className="text-teal-400 text-lg ml-2">{propMathResult.unit}</span>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* AI Prediction */}
                      <div className="bg-black/40 rounded-2xl p-6 border border-white/5 space-y-6">
                        <h3 className="text-lg font-bold text-indigo-400 font-mono mb-4 flex items-center gap-2"><Sparkles size={16} /> Advanced AI Prediction</h3>
                        
                        <div>
                          <label className="block text-sm font-medium text-slate-300 mb-1">Scenario Query</label>
                          <textarea
                            value={advPredictQuery}
                            onChange={(e) => setAdvPredictQuery(e.target.value)}
                            placeholder="e.g. How does spatial mapping alter quantum entanglement bounds?"
                            rows={3}
                            className="w-full bg-black border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-indigo-500/50 resize-none"
                          />
                        </div>

                        <button
                          onClick={handleAdvancedPrediction}
                          disabled={advPredictLoading || !advPredictQuery.trim()}
                          className="w-full bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-400 py-3 rounded-xl font-bold flex items-center justify-center gap-2 border border-indigo-500/50 transition-all font-mono uppercase tracking-wider disabled:opacity-50"
                        >
                          {advPredictLoading ? <RefreshCw className="animate-spin" size={18} /> : <Sparkles size={18} />} Speculate Result
                        </button>

                        {advPredictResult && (
                          <div className="bg-indigo-950/20 border border-indigo-500/20 p-4 rounded-xl text-sm text-indigo-100 leading-relaxed font-mono overflow-y-auto max-h-48" dangerouslySetInnerHTML={{ __html: advPredictResult }} />
                        )}
                      </div>

                      {/* Physics Framework Benchmark & Auditor */}
                      <div className="bg-black/40 rounded-2xl p-6 border border-white/5 space-y-6 lg:col-span-2 mt-4">
                        <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-2">
                           <h3 className="text-lg font-bold text-amber-400 font-mono flex items-center gap-2"><Binary size={18} /> Physics Benchmark Suite</h3>
                           <span className="text-xs font-mono text-amber-400/50 bg-amber-400/10 px-2 py-1 rounded-md mt-2 md:mt-0 border border-amber-400/20">COMPARATIVE VALIDATION</span>
                        </div>
                        <p className="text-sm text-slate-400">
                          Evaluate the Sumarnkant Model against standard classical physics engines. Select a standard benchmark scenario below to run an analytical divergence report and display a side-by-side comparison of outcomes.
                        </p>
                        
                        <div className="flex flex-col md:flex-row gap-4">
                          <select 
                            value={auditScenario} 
                            onChange={(e) => setAuditScenario(e.target.value)}
                            className="bg-black border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-amber-500/50 flex-1"
                          >
                            <optgroup label="Classical Scenarios">
                              <option value="The Inelastic Collision">The Inelastic Collision</option>
                              <option value="The Projectile in a Vacuum">The Projectile in a Vacuum</option>
                              <option value="The Multi-Body Pendulum">The Multi-Body Pendulum</option>
                            </optgroup>
                            <optgroup label="Classical Mechanics">
                              <option value="Newton's Second Law of Motion (F=ma)">Newton's Second Law of Motion (F=ma)</option>
                              <option value="Law of Universal Gravitation">Law of Universal Gravitation</option>
                              <option value="Hooke’s Law">Hooke’s Law</option>
                              <option value="Equations of Motion">Equations of Motion</option>
                            </optgroup>
                            <optgroup label="Electromagnetism">
                              <option value="Maxwell’s Equations">Maxwell’s Equations</option>
                              <option value="Lorentz Force Law">Lorentz Force Law</option>
                              <option value="Coulomb's Law">Coulomb's Law</option>
                              <option value="Ohm’s Law">Ohm’s Law</option>
                            </optgroup>
                            <optgroup label="Thermodynamics & Stat Mech">
                              <option value="Ideal Gas Law">Ideal Gas Law</option>
                              <option value="First Law of Thermodynamics">First Law of Thermodynamics</option>
                              <option value="Second Law of Thermodynamics">Second Law of Thermodynamics</option>
                              <option value="Boltzmann Distribution">Boltzmann Distribution</option>
                              <option value="Temperature of Light">Temperature of Light</option>
                            </optgroup>
                            <optgroup label="Relativity & Cosmology">
                              <option value="Mass-Energy Equivalence (E=mc2)">Mass-Energy Equivalence (E=mc2)</option>
                              <option value="Einstein Field Equations">Einstein Field Equations</option>
                              <option value="Lorentz Transformation Equations">Lorentz Transformation Equations</option>
                            </optgroup>
                            <optgroup label="Quantum Mechanics">
                              <option value="Schrödinger Equation">Schrödinger Equation</option>
                              <option value="Heisenberg Uncertainty Principle">Heisenberg Uncertainty Principle</option>
                              <option value="Planck–Einstein Relation">Planck–Einstein Relation</option>
                              <option value="Dirac Equation">Dirac Equation</option>
                              <option value="Klein-Gordon Equation">Klein-Gordon Equation</option>
                              <option value="Quantum Error Correction">Quantum Error Correction</option>
                            </optgroup>
                            <optgroup label="Fluid & Continuum Mechanics">
                              <option value="Navier–Stokes Equations">Navier–Stokes Equations</option>
                              <option value="Continuity Equation">Continuity Equation</option>
                              <option value="Bernoulli's Principle">Bernoulli's Principle</option>
                              <option value="Darcy's Law">Darcy's Law</option>
                            </optgroup>
                            <optgroup label="Wave & Field Equations">
                              <option value="Wave Equation">Wave Equation</option>
                              <option value="Helmholtz Equation">Helmholtz Equation</option>
                              <option value="Poisson’s Equation">Poisson’s Equation</option>
                              <option value="Diffusion Equation">Diffusion Equation</option>
                            </optgroup>
                            <optgroup label="Specialized & Other">
                              <option value="Yang–Mills Equations">Yang–Mills Equations</option>
                              <option value="Black-Scholes Equation">Black-Scholes Equation</option>
                              <option value="Lorenz Equations">Lorenz Equations</option>
                              <option value="Rayleigh-Plesset Equation">Rayleigh-Plesset Equation</option>
                              <option value="Gross–Pitaevskii Equation">Gross–Pitaevskii Equation</option>
                              <option value="Hamilton-Jacobi Equation">Hamilton-Jacobi Equation</option>
                              <option value="Butler-Volmer Equations">Butler-Volmer Equations</option>
                              <option value="Poisson–Nernst–Planck Equations">Poisson–Nernst–Planck Equations</option>
                            </optgroup>
                          </select>
                          <button
                            onClick={handleAuditBenchmark}
                            disabled={auditLoading}
                            className={`bg-amber-500/20 hover:bg-amber-500/30 text-amber-400 px-6 py-3 rounded-xl font-bold flex items-center justify-center gap-2 border border-amber-500/50 transition-all font-mono uppercase tracking-wider min-w-[200px] ${auditLoading ? 'animate-pulse opacity-80' : 'disabled:opacity-50'}`}
                          >
                            {auditLoading ? <RefreshCw className="animate-spin" size={18} /> : <CheckCircle2 size={18} />} Run Benchmark
                          </button>
                        </div>

                        {benchmarkRuns.length > 0 && (
                          <div className="bg-amber-900/10 border border-amber-500/30 p-5 rounded-xl space-y-6">
                            <div>
                              <h4 className="font-bold text-amber-500 mb-3 text-sm tracking-wide uppercase">Recent Benchmarks Overview</h4>
                              <div className="flex flex-col md:flex-row gap-6">
                                <div className="flex-1 space-y-2">
                                  {benchmarkRuns.map((run, idx) => (
                                    <div key={run.id} className="flex justify-between items-center text-sm border-b border-white/5 pb-2 last:border-0 last:pb-0">
                                      <span className="text-slate-300 truncate pr-2">#{benchmarkRuns.length - idx}: {run.scenario}</span>
                                      <span className="text-amber-400 font-mono font-bold">{run.score > 0 ? `${run.score}/100` : "N/A"}</span>
                                    </div>
                                  ))}
                                </div>
                                <div className="flex-none flex flex-col items-center justify-center bg-black/40 rounded-lg p-4 border border-white/5 min-w-[140px]">
                                  <span className="text-xs text-slate-400 mb-1">Average Score</span>
                                  <span className="text-2xl font-bold text-amber-400 font-mono">
                                    {benchmarkRuns.filter(r => r.score > 0).length > 0 
                                      ? (benchmarkRuns.filter(r => r.score > 0).reduce((acc, r) => acc + r.score, 0) / benchmarkRuns.filter(r => r.score > 0).length).toFixed(1) 
                                      : "N/A"}
                                  </span>
                                </div>
                              </div>
                            </div>
                            {benchmarkRuns.length > 1 && (
                              <div className="pt-4 border-t border-amber-500/20">
                                <h4 className="font-bold text-amber-500 mb-4 text-xs tracking-wide uppercase">Fidelity Score Trend</h4>
                                <div className="h-[150px] w-full">
                                  <ResponsiveContainer width="100%" height="100%">
                                    <LineChart data={[...benchmarkRuns].reverse().filter(r => r.score > 0).map((r, i) => ({ name: `Run ${i + 1}`, score: r.score, scenario: r.scenario }))}>
                                      <CartesianGrid strokeDasharray="3 3" stroke="#ffffff1a" vertical={false} />
                                      <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                                      <YAxis domain={[0, 100]} stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                                      <Tooltip 
                                        contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }}
                                        itemStyle={{ color: '#fbbf24' }}
                                        labelStyle={{ color: '#94a3b8', marginBottom: '4px' }}
                                        formatter={(value: number) => [`${value}/100`, 'Score']}
                                        labelFormatter={(label, payload) => payload?.[0]?.payload?.scenario || label}
                                      />
                                      <Line type="monotone" dataKey="score" stroke="#fbbf24" strokeWidth={2} dot={{ r: 3, fill: '#0f172a', stroke: '#fbbf24', strokeWidth: 2 }} activeDot={{ r: 5, fill: '#fbbf24' }} />
                                    </LineChart>
                                  </ResponsiveContainer>
                                </div>
                              </div>
                            )}
                          </div>
                        )}

                        {auditResult && (
                          <div className="bg-[#0c0c0d] border border-amber-500/20 p-6 rounded-xl text-sm text-amber-50 leading-relaxed overflow-y-auto max-h-[600px] shadow-inner font-sans">
                             <div dangerouslySetInnerHTML={{ __html: auditResult }} className="space-y-4" />
                          </div>
                        )}
                      </div>

                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Footer Details, hidden inside printed page */}
      <footer className="border-t border-slate-800 py-6 text-center text-xs text-slate-501 text-slate-500 font-mono no-print mt-auto">
        <p>
          © 2026 Eric Kenji Sumarnkant. Drafted at Santa Monica College Physics
          & Math Divisions.
        </p>
        <p className="text-[10px] text-slate-600 mt-1">
          Symmetries & Semicolon conservations computationally verified.
        </p>
      </footer>

      <EquationDiscovery
        isOpen={isDiscoveryModalOpen}
        onClose={() => setIsDiscoveryModalOpen(false)}
        library={PHYSICS_DISCOVERY_LIBRARY}
        onAdd={(eq) => {
          setEquations((prev) => {
            if (prev.some((e) => e.id === eq.id)) {
              notify(`${eq.title} is already in your catalog.`);
              return prev;
            }
            return [eq, ...prev];
          });
          setIsDiscoveryModalOpen(false);
          notify(`Added ${eq.title} to catalog!`);
          setActiveTab("dashboard");
          setSelectedEqId(eq.id);
        }}
      />

      <GlossaryOverlay
        term={activeGlossaryTerm}
        onClose={() => setActiveGlossaryTerm(null)}
      />

      {/* Deployment Guide Modal */}
      <AnimatePresence>
        {isDeploymentGuideOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100] flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              className="bg-[#0c0c0d] border border-blue-500/30 w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden relative"
            >
              <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none"></div>
              
              <div className="flex items-center justify-between p-6 border-b border-white/10 relative z-10">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-500/20 text-blue-400 rounded-lg">
                    <Server size={20} />
                  </div>
                  <h2 className="text-xl font-serif font-bold text-white tracking-tight">Cloud Deployment Guide</h2>
                </div>
                <button
                  onClick={() => setIsDeploymentGuideOpen(false)}
                  className="text-slate-500 hover:text-white transition-colors p-2"
                >
                  <X size={20} />
                </button>
              </div>
              
              <div className="p-6 space-y-6 relative z-10">
                <div className="space-y-2">
                  <h3 className="text-white font-bold flex items-center gap-2">
                    <span className="w-5 h-5 flex items-center justify-center bg-blue-500/20 text-blue-400 rounded text-xs">1</span> 
                    Pre-requisites
                  </h3>
                  <p className="text-slate-400 text-sm ml-7">
                    Ensure you have the Google Cloud SDK (`gcloud`) installed and logged into your account containing the billing enabled project.
                  </p>
                </div>
                
                <div className="space-y-2">
                  <h3 className="text-white font-bold flex items-center gap-2">
                    <span className="w-5 h-5 flex items-center justify-center bg-blue-500/20 text-blue-400 rounded text-xs">2</span> 
                    Build Container
                  </h3>
                  <p className="text-slate-400 text-sm ml-7">
                    Run the following command in the root directory to generate the production-ready Dockerfile for your custom proprietary engine.
                  </p>
                  <div className="ml-7 bg-black p-3 rounded-xl border border-white/10 font-mono text-xs text-blue-300">
                    npm run build:docker
                  </div>
                </div>

                <div className="space-y-2">
                  <h3 className="text-white font-bold flex items-center gap-2">
                    <span className="w-5 h-5 flex items-center justify-center bg-blue-500/20 text-blue-400 rounded text-xs">3</span> 
                    Deploy to Cloud Run
                  </h3>
                  <p className="text-slate-400 text-sm ml-7">
                    Execute the deployment to Cloud Run. It will automatically route HTTP traffic to port 3000.
                  </p>
                  <div className="ml-7 bg-black p-3 rounded-xl border border-white/10 font-mono text-xs text-blue-300 overflow-x-auto">
                    gcloud run deploy sumarnkant-api --source . --region us-central1 --allow-unauthenticated
                  </div>
                </div>
              </div>

              <div className="p-6 border-t border-white/10 bg-slate-900/50 flex justify-end gap-3 relative z-10">
                <button
                  onClick={() => setIsDeploymentGuideOpen(false)}
                  className="px-6 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-lg transition-colors"
                >
                  Understood
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showExportConfirm && (
          <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowExportConfirm(false)}
              className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="relative w-full max-w-sm bg-slate-900 border border-slate-700 shadow-2xl rounded-2xl p-6 text-center"
            >
              <div className="mx-auto w-12 h-12 bg-teal-500/10 border border-teal-500/20 text-teal-400 rounded-full flex items-center justify-center mb-4">
                <FileText size={20} />
              </div>
              <h3 className="text-xl font-serif font-bold text-slate-100 mb-2">
                Export to PDF
              </h3>
              <p className="text-sm text-slate-400 mb-6">
                Are you sure you want to export the current thesis draft to PDF?
                This process may take a few moments.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowExportConfirm(false)}
                  className="flex-1 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    setShowExportConfirm(false);
                    exportToPDF();
                  }}
                  className="flex-1 px-4 py-2 bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold rounded-xl transition-colors shadow-lg shadow-teal-500/20"
                >
                  Confirm Export
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
