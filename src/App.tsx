import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Languages, 
  Sparkles, 
  BookOpen, 
  Type as TypeIcon, 
  ArrowRight, 
  RotateCcw, 
  Copy, 
  Check, 
  Info,
  AlertCircle,
  Loader2,
  ChevronRight
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { reviewKhmerText, ReviewMode, ReviewResult } from "./lib/gemini";
import { translations, Language } from "./lib/translations";

export default function App() {
  const [inputText, setInputText] = useState("");
  const [result, setResult] = useState<ReviewResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [mode, setMode] = useState<ReviewMode>("correct");
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lang, setLang] = useState<Language>("en");

  const t = translations[lang];

  const handleReview = async () => {
    if (!inputText.trim()) return;
    
    setIsLoading(true);
    setError(null);
    try {
      const data = await reviewKhmerText(inputText, mode);
      setResult(data);
    } catch (err) {
      console.error(err);
      setError(t.error);
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (result?.refined) {
      navigator.clipboard.writeText(result.refined);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const reset = () => {
    setInputText("");
    setResult(null);
    setError(null);
  };

  return (
    <TooltipProvider>
      <div className="min-h-screen bg-slate-50/50 font-sans selection:bg-indigo-100 selection:text-indigo-900">
        {/* Header */}
        <header className="sticky top-0 z-50 w-full border-b bg-white/80 backdrop-blur-md">
          <div className="container mx-auto flex h-16 items-center justify-between px-4">
            <div className="flex items-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-lg shadow-indigo-200">
                <Languages className="h-6 w-6" />
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-tight text-slate-900">{t.title} <span className="text-indigo-600">Review</span></h1>
                <p className="text-xs font-medium text-slate-500">{t.subtitle}</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center rounded-lg bg-slate-100 p-1">
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className={`h-7 px-3 text-xs ${lang === "en" ? "bg-white shadow-sm" : "text-slate-500"}`}
                  onClick={() => setLang("en")}
                >
                  EN
                </Button>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className={`h-7 px-3 text-xs ${lang === "km" ? "bg-white shadow-sm font-khmer" : "text-slate-500 font-khmer"}`}
                  onClick={() => setLang("km")}
                >
                  ខ្មែរ
                </Button>
              </div>
              <div className="hidden items-center gap-4 md:flex">
                <Badge variant="secondary" className="bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border-indigo-100">{t.poweredBy}</Badge>
              </div>
            </div>
          </div>
        </header>

        <main className="container mx-auto max-w-7xl px-4 py-8">
          <div className="grid gap-8 lg:grid-cols-12">
            {/* Left Column: Input & Controls */}
            <div className="lg:col-span-7 space-y-6">
              <Card className="border-slate-200 shadow-sm overflow-hidden">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg font-semibold">{t.inputTitle}</CardTitle>
                    <div className="flex items-center gap-2">
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={reset}
                        className="h-8 text-slate-500 hover:text-slate-900"
                      >
                        <RotateCcw className="mr-2 h-3.5 w-3.5" />
                        {t.reset}
                      </Button>
                    </div>
                  </div>
                  <CardDescription>
                    {t.inputDesc}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{t.try}</span>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="h-7 text-[10px] border-slate-200 text-slate-600"
                      onClick={() => setInputText("Soursdey, tver ey neng?")}
                    >
                      {t.slangLatin}
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="h-7 text-[10px] border-slate-200 text-slate-600"
                      onClick={() => setInputText("ខ្ញុំទៅសាលារៀនជាមួយមិត្តភក្តិរបស់ខ្ញុំ។")}
                    >
                      {t.simpleSentence}
                    </Button>
                  </div>

                  <div className="relative group">
                    <Textarea
                      placeholder={t.placeholder}
                      className="min-h-[300px] resize-none border-slate-200 bg-slate-50/30 p-4 text-lg font-khmer leading-relaxed focus-visible:ring-indigo-500 transition-all"
                      value={inputText}
                      onChange={(e) => setInputText(e.target.value)}
                    />
                    <div className="absolute bottom-3 right-3 text-xs text-slate-400 font-medium">
                      {inputText.length} {t.characters}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <Tabs 
                      value={mode} 
                      onValueChange={(v) => setMode(v as ReviewMode)}
                      className="w-full sm:w-auto"
                    >
                      <TabsList className="grid w-full grid-cols-3 bg-slate-100/80 p-1">
                        <TabsTrigger value="correct" className="data-[state=active]:bg-white data-[state=active]:text-indigo-600 data-[state=active]:shadow-sm">
                          <Sparkles className="mr-2 h-3.5 w-3.5" />
                          {t.correct}
                        </TabsTrigger>
                        <TabsTrigger value="formalize" className="data-[state=active]:bg-white data-[state=active]:text-indigo-600 data-[state=active]:shadow-sm">
                          <BookOpen className="mr-2 h-3.5 w-3.5" />
                          {t.formalize}
                        </TabsTrigger>
                        <TabsTrigger value="transliterate" className="data-[state=active]:bg-white data-[state=active]:text-indigo-600 data-[state=active]:shadow-sm">
                          <TypeIcon className="mr-2 h-3.5 w-3.5" />
                          {t.script}
                        </TabsTrigger>
                      </TabsList>
                    </Tabs>

                    <Button 
                      className="ml-auto w-full sm:w-auto bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-100 transition-all active:scale-95"
                      disabled={!inputText.trim() || isLoading}
                      onClick={handleReview}
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          {t.analyzing}
                        </>
                      ) : (
                        <>
                          {t.analyze}
                          <ArrowRight className="ml-2 h-4 w-4" />
                        </>
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {error && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center gap-3 rounded-lg border border-red-100 bg-red-50 p-4 text-sm text-red-600"
                >
                  <AlertCircle className="h-5 w-5 shrink-0" />
                  {error}
                </motion.div>
              )}
            </div>

            {/* Right Column: Output & Insights */}
            <div className="lg:col-span-5 space-y-6">
              <AnimatePresence mode="wait">
                {!result && !isLoading ? (
                  <motion.div
                    key="empty"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex h-full min-h-[400px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white/50 p-12 text-center"
                  >
                    <div className="mb-4 rounded-full bg-indigo-50 p-4 text-indigo-600">
                      <Sparkles className="h-8 w-8" />
                    </div>
                    <h3 className="text-lg font-semibold text-slate-900">{t.readyTitle}</h3>
                    <p className="mt-2 max-w-[280px] text-sm text-slate-500">
                      {t.readyDesc}
                    </p>
                  </motion.div>
                ) : isLoading ? (
                  <motion.div
                    key="loading"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex h-full min-h-[400px] flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm"
                  >
                    <div className="relative mb-8">
                      <div className="h-20 w-20 animate-pulse rounded-full bg-indigo-50"></div>
                      <Loader2 className="absolute inset-0 m-auto h-10 w-10 animate-spin text-indigo-600" />
                    </div>
                    <h3 className="text-lg font-semibold text-slate-900">{t.loadingTitle}</h3>
                    <p className="mt-2 max-w-[280px] text-sm text-slate-500">
                      {t.loadingDesc}
                    </p>
                  </motion.div>
                ) : (
                  <motion.div
                    key="result"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="space-y-6"
                  >
                    <Card className="border-indigo-100 shadow-md shadow-indigo-50/50 overflow-hidden">
                      <CardHeader className="bg-indigo-50/30 pb-3">
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-lg font-semibold text-indigo-900">{t.refinedTitle}</CardTitle>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            onClick={copyToClipboard}
                            className="h-8 border-indigo-200 text-indigo-700 hover:bg-indigo-100"
                          >
                            {copied ? <Check className="mr-2 h-3.5 w-3.5" /> : <Copy className="mr-2 h-3.5 w-3.5" />}
                            {copied ? t.copied : t.copy}
                          </Button>
                        </div>
                      </CardHeader>
                      <CardContent className="pt-4">
                        <div className="rounded-lg bg-slate-50 p-4 font-khmer text-lg leading-relaxed text-slate-900">
                          {result?.refined}
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="border-slate-200 shadow-sm">
                      <CardHeader className="pb-2">
                        <div className="flex items-center gap-2">
                          <Info className="h-4 w-4 text-indigo-600" />
                          <CardTitle className="text-sm font-semibold uppercase tracking-wider text-slate-500">{t.insightsTitle}</CardTitle>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <p className="text-sm text-slate-600 leading-relaxed italic">
                          "{result?.explanation}"
                        </p>
                        
                        <Separator className="bg-slate-100" />
                        
                        <div className="space-y-3">
                          <h4 className="text-xs font-bold uppercase tracking-widest text-slate-400">{t.changesTitle}</h4>
                          <ScrollArea className="h-[200px] pr-4">
                            <div className="space-y-3">
                              {result?.changes.map((change, idx) => (
                                <div key={idx} className="group rounded-lg border border-slate-100 bg-slate-50/50 p-3 transition-colors hover:bg-white hover:border-indigo-100">
                                  <div className="mb-2 flex items-center justify-between">
                                    <Badge variant="outline" className="capitalize text-[10px] h-5 border-indigo-200 text-indigo-600">
                                      {change.type}
                                    </Badge>
                                  </div>
                                  <div className="flex items-center gap-2 font-khmer text-sm">
                                    <span className="text-slate-400 line-through">{change.original}</span>
                                    <ChevronRight className="h-3 w-3 text-slate-300" />
                                    <span className="font-semibold text-indigo-600">{change.replacement}</span>
                                  </div>
                                  <p className="mt-1.5 text-xs text-slate-500 leading-snug">
                                    {change.reason}
                                  </p>
                                </div>
                              ))}
                            </div>
                          </ScrollArea>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </main>

        {/* Footer */}
        <footer className="mt-auto border-t bg-white py-8">
          <div className="container mx-auto px-4 text-center">
            <p className="text-sm text-slate-500">
              {t.footerText}
            </p>
            <div className="mt-4 flex justify-center gap-6 text-xs font-medium text-slate-400">
              <span className="hover:text-indigo-600 cursor-pointer transition-colors">{t.footerLink1}</span>
              <span className="hover:text-indigo-600 cursor-pointer transition-colors">{t.footerLink2}</span>
              <span className="hover:text-indigo-600 cursor-pointer transition-colors">{t.footerLink3}</span>
            </div>
          </div>
        </footer>
      </div>
    </TooltipProvider>
  );
}
