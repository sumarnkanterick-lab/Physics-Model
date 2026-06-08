import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Calculator, BookOpen, Layers, BarChart, ChevronRight } from 'lucide-react';

const TOPICS = [
  {
    id: "definitions_foundations",
    title: "Definitions & Foundations",
    icon: <BookOpen size={18} />,
    sections: [
      {
        subtitle: "The Real Numbers",
        content: `• Natural Numbers: {1, 2, 3, ...}\n• Whole Numbers: {0, 1, 2, ...}\n• Integers: {..., -2, -1, 0, 1, 2, ...}\n• Rational Numbers: Can be expressed as a/b (e.g., 1/2, -3).\n• Irrational Numbers: Cannot be expressed as a simple fraction (e.g., π, √2).\n• Real Numbers: All rational and irrational numbers.`
      },
      {
        subtitle: "Basic Rules of Algebra",
        content: `• Commutative Property: a+b=b+a ; ab=ba\n• Associative Property: (a+b)+c=a+(b+c) ; (ab)c=a(bc)\n• Distributive Property: a(b+c)=ab+ac`
      },
      {
        subtitle: "Order of Operations",
        content: `• PEMDAS / BODMAS\n1. Parentheses / Brackets\n2. Exponents / Orders\n3. Multiplication and Division (Left to Right)\n4. Addition and Subtraction (Left to Right)`
      },
      {
        subtitle: "Imaginary and Complex Numbers",
        content: `• Imaginary Unit: i = √(-1)\n• i^2 = -1\n• Complex Number Form: a + bi (where 'a' is real and 'bi' is imaginary)`
      }
    ]
  },
  {
    id: "exponents_radicals",
    title: "Exponents & Radicals",
    icon: <Layers size={18} />,
    sections: [
      {
        subtitle: "Properties of Exponents",
        content: `• Product Rule: x^m * x^n = x^(m+n)\n• Quotient Rule: x^m / x^n = x^(m-n)\n• Power Rule: (x^m)^n = x^(m*n)\n• Zero Exponent: x^0 = 1 (if x ≠ 0)\n• Negative Exponent: x^(-n) = 1/(x^n)`
      },
      {
        subtitle: "Properties of Radicals",
        content: `• Product Property: √(ab) = √a * √b\n• Quotient Property: √(a/b) = √a / √b\n• Simplification: Extracting perfect squares from under the radical.`
      },
      {
        subtitle: "Rational Exponents",
        content: `• x^(a/b) = ^b√(x^a) = (^b√x)^a\n• Note: The denominator represents the root, the numerator represents the power.`
      },
      {
        subtitle: "Powers, Roots, and Prime Factorizations",
        content: `• √x = x^(1/2)\n• Prime Factorization: Breaking down a composite number into a set of prime numbers (e.g., 12 = 2^2 * 3).`
      }
    ]
  },
  {
    id: "algebra",
    title: "Algebra & Functions",
    icon: <Calculator size={18} />,
    sections: [
      {
        subtitle: "Set-Builder Notation & Graphs",
        content: `• Example: {x | x > 0} (The set of all x such that x is greater than 0).\n• Represented on a number line using open/closed circles and shading.`
      },
      {
        subtitle: "Slope Formula & Equations of Lines",
        content: `• Slope (m): (y2 - y1) / (x2 - x1)\n• Point-Slope Form: y - y1 = m(x - x1)\n• Slope-Intercept Form: y = mx + b\n• Standard Form: Ax + By = C`
      },
      {
        subtitle: "Systems of Equations & Inequalities",
        content: `• Methods: Substitution, Elimination.\n• Inequality Graphing: Shade above for > / ≥, below for < / ≤.`
      },
      {
        subtitle: "Variation",
        content: `• Direct Variation: y = kx\n• Inverse Variation: y = k/x\n• Joint Variation: y = kxz\n• (k is the constant of variation)`
      }
    ]
  },
  {
    id: "polynomials",
    title: "Polynomials & Rationals",
    icon: <Layers size={18} />,
    sections: [
      {
        subtitle: "Polynomials and Functions",
        content: `• Standard Form: P(x) = a_n x^n + ... + a_1 x + a_0\n• Degree: The highest exponent in the polynomial.`
      },
      {
        subtitle: "Special Factorizations",
        content: `• Difference of Squares: a^2 - b^2 = (a - b)(a + b)\n• Perfect Square Trinomials: a^2 ± 2ab + b^2 = (a ± b)^2\n• Sum of Cubes: a^3 + b^3 = (a + b)(a^2 - ab + b^2)\n• Difference of Cubes: a^3 - b^3 = (a - b)(a^2 + ab + b^2)`
      },
      {
        subtitle: "Rational Expressions",
        content: `• Simplification: Factor numerators and denominators and cancel common factors.\n• Domain Constraints: Set denominator equal to 0 to find excluded values.`
      }
    ]
  },
  {
    id: "advanced_algebra",
    title: "Advanced Algebra",
    icon: <BarChart size={18} />,
    sections: [
      {
        subtitle: "Quadratic Functions & Inequalities",
        content: `• Standard form: ax^2 + bx + c = 0\n• Vertex form: y = a(x - h)^2 + k`
      },
      {
        subtitle: "The Quadratic Formula",
        content: `• x = (-b ± √(b^2 - 4ac)) / (2a)\n• Discriminant: Δ = b^2 - 4ac (Determines number and type of solutions)`
      },
      {
        subtitle: "Algebra of Functions",
        content: `• Operations: (f+g)(x)=f(x)+g(x), (fg)(x)=f(x)g(x)\n• Composite functions: (f ◦ g)(x) = f(g(x))\n• Inverse functions: f(f^(-1)(x)) = x`
      },
      {
        subtitle: "Exponential and Logarithmic Functions",
        content: `• y = a * b^x\n• log_b(x) = y ↔ b^y = x\n• Product Rule: log(xy) = log(x) + log(y)\n• Power/Quotient/Base Change Rules`
      }
    ]
  },
  {
    id: "geometry_formulas",
    title: "Geometry & Formulas",
    icon: <BarChart size={18} />,
    sections: [
      {
        subtitle: "Triangles",
        content: `• Sum of interior angles = 180°\n• Pythagorean Theorem (Right Triangles): a^2 + b^2 = c^2\n• Area = (1/2) * base * height`
      },
      {
        subtitle: "Area, Perimeter, and Volume",
        content: `• Rectangle: Area = l*w, Perimeter = 2l+2w\n• Circle: Area = πr^2, Circumference = 2πr\n• Cylinder Area/Volume: V = πr^2h\n• Rectangular Solid Volume: V = l*w*h`
      },
      {
        subtitle: "Distance, Percent, & Temperature",
        content: `• Distance Form: d = rt (Distance = Rate * Time)\n• Distance between two points: d = √((x2-x1)^2 + (y2-y1)^2)\n• Percent: Part = (Percent/100) * Whole\n• Temp: F = (9/5)C + 32, C = (5/9)(F - 32)`
      },
      {
        subtitle: "Metric & U.S. Customary Equivalents",
        content: `• 1 in = 2.54 cm\n• 1 mi = 1.609 km\n• 1 kg = 2.2046 lbs\n• 1 liter = 1.0567 qt`
      }
    ]
  },
  {
    id: "conics",
    title: "Conic Sections",
    icon: <BarChart size={18} />,
    sections: [
      {
        subtitle: "Equations of an Ellipse",
        content: `• Standard Center (h,k): (x-h)^2/a^2 + (y-k)^2/b^2 = 1\n• c^2 = a^2 - b^2 (a > b)`
      },
      {
        subtitle: "Equations of a Hyperbola",
        content: `• Standard Center (h,k): (x-h)^2/a^2 - (y-k)^2/b^2 = 1\n• Asymptotes: y-k = ±(b/a)(x-h)`
      },
      {
        subtitle: "More Graphing (Parabolas and Circles)",
        content: `• Circle: (x-h)^2 + (y-k)^2 = r^2\n• Parabola: (x-h)^2 = 4p(y-k) (Vertical axis) or (y-k)^2 = 4p(x-h) (Horizontal axis)`
      }
    ]
  },
  {
    id: "discrete_math",
    title: "Miscellaneous Topics",
    icon: <Layers size={18} />,
    sections: [
      {
        subtitle: "Factorial Notation & The Binomial Theorem",
        content: `• n! = n * (n-1) * ... * 1\n• (x + y)^n = Σ (k=0 to n) [C(n,k) * x^(n-k) * y^k]`
      },
      {
        subtitle: "Sequences & Series",
        content: `• Arithmetic Seq: a_n = a_1 + (n-1)d\n• Geometric Seq: a_n = a_1 * r^(n-1)\n• Summation Notation: Σ indicates sum of terms.`
      },
      {
        subtitle: "Permutations and Combinations",
        content: `• Permutations: P(n,r) = n! / (n-r)! (Order matters)\n• Combinations: C(n,r) = n! / (r!(n-r)!) (Order does not matter)`
      }
    ]
  }
];

export function MathematicsFramework() {
  const [activeTopic, setActiveTopic] = useState(TOPICS[0].id);

  const selectedTopic = TOPICS.find(t => t.id === activeTopic);

  return (
    <div className="flex flex-col h-full bg-[#0c0c0d]/80 rounded-3xl border border-white/5 overflow-hidden shadow-2xl">
      <div className="p-6 border-b border-white/5 bg-slate-950/40">
        <h2 className="text-xl font-medium text-white flex items-center gap-2 mb-2">
           <Calculator className="text-[#d4af37]" size={20} />
           Comprehensive Mathematics Framework
        </h2>
        <p className="text-sm text-slate-400">
           A structured syllabus of arithmetic, algebra, conic sections, functions, and discrete mathematics.
        </p>
      </div>

      <div className="flex-1 min-h-0 flex flex-col lg:flex-row">
        {/* Sidebar */}
        <div className="w-full lg:w-72 flex-shrink-0 border-b lg:border-b-0 lg:border-r border-white/5 bg-slate-950/20 overflow-y-auto p-4 flex flex-col gap-2">
          {TOPICS.map((topic) => (
            <button
              key={topic.id}
              onClick={() => setActiveTopic(topic.id)}
              className={`flex items-center justify-between p-3 rounded-xl transition-all ${
                activeTopic === topic.id
                  ? "bg-white/10 text-white border border-white/10"
                  : "bg-transparent text-slate-400 hover:text-slate-200 hover:bg-white/5 border border-transparent"
              }`}
            >
              <div className="flex items-center gap-3">
                <span className={activeTopic === topic.id ? "text-[#d4af37]" : "text-slate-500"}>
                  {topic.icon}
                </span>
                <span className="text-sm font-medium text-left">{topic.title}</span>
              </div>
              <ChevronRight size={14} className={`transition-transform ${activeTopic === topic.id ? "text-slate-400" : "opacity-0"}`} />
            </button>
          ))}
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto bg-[#080809] p-6 lg:p-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTopic}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="max-w-3xl space-y-8"
            >
              <div className="border-b border-white/10 pb-6 mb-6">
                <h3 className="text-2xl font-serif text-slate-100 flex items-center gap-3">
                  {selectedTopic?.title}
                </h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {selectedTopic?.sections.map((section, idx) => (
                  <div key={idx} className="bg-slate-950/50 p-6 rounded-2xl border border-slate-800 shadow-lg relative overflow-hidden">
                     {/* decorative accent */}
                     <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-[#d4af37]/60 to-transparent"></div>
                     <h4 className="text-md font-bold text-slate-200 mb-4">{section.subtitle}</h4>
                     <div className="space-y-2 text-sm text-slate-400 font-mono leading-relaxed whitespace-pre-wrap">
                       {section.content}
                     </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
