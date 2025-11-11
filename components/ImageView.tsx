import React, { useState, useEffect, useCallback } from 'react';
import Spinner from './common/Spinner';
import Icon from './common/Icon';
import { generateImage, editImage } from '../services/geminiService';
import { GenerationHistoryItem } from '../types';

const loadingMessages = [
    "جارٍ تحضير لوحة الرسم الرقمية...",
    "يتم مزج الألوان الافتراضية...",
    "الذكاء الاصطناعي يبدع بضربات الفرشاة...",
    "يتم تجميع البيكسلات لعملك الفني...",
    "لحظات قليلة وتكتمل تحفتك الفنية...",
];

type AspectRatio = "16:9" | "1:1" | "9:16" | "4:3" | "3:4";
type Mode = 'generate' | 'edit';

const ImageView: React.FC = () => {
    const [mode, setMode] = useState<Mode>('generate');
    const [prompt, setPrompt] = useState('');
    const [numImages, setNumImages] = useState<number>(1);
    const [aspectRatio, setAspectRatio] = useState<AspectRatio>('16:9');
    const [stylePreset, setStylePreset] = useState('none');
    const [negativePrompt, setNegativePrompt] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [resultImages, setResultImages] = useState<string[]>([]);
    const [sourceImage, setSourceImage] = useState<{ data: string; mimeType: string } | null>(null);
    const [generationHistory, setGenerationHistory] = useState<GenerationHistoryItem[]>([]);
    const [loadingMessage, setLoadingMessage] = useState(loadingMessages[0]);

    useEffect(() => {
        let interval: number;
        if (isLoading) {
            interval = window.setInterval(() => {
                setLoadingMessage(prev => {
                    const currentIndex = loadingMessages.indexOf(prev);
                    const nextIndex = (currentIndex + 1) % loadingMessages.length;
                    return loadingMessages[nextIndex];
                });
            }, 2500);
        }
        return () => clearInterval(interval);
    }, [isLoading]);
    
    const resetStateForModeChange = useCallback(() => {
        setPrompt('');
        setResultImages([]);
        setError(null);
        setSourceImage(null);
    }, []);

    useEffect(() => {
        resetStateForModeChange();
    }, [mode, resetStateForModeChange]);


    const handleGenerate = async () => {
        if (!prompt || isLoading) return;
        setIsLoading(true);
        setError(null);
        setResultImages([]);

        try {
            const images = await generateImage({
                prompt,
                numberOfImages: numImages,
                aspectRatio,
                stylePreset,
                negativePrompt
            });
            if (images.length > 0) {
                setResultImages(images);
                const historyItem: GenerationHistoryItem = { 
                    type: 'generate',
                    prompt, 
                    images, 
                    timestamp: Date.now(),
                    numImages,
                    aspectRatio,
                    stylePreset,
                    negativePrompt
                };
                setGenerationHistory(prev => [historyItem, ...prev]);
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'حدث خطأ غير متوقع');
        } finally {
            setIsLoading(false);
        }
    };

    const handleEdit = async () => {
        if (!prompt || !sourceImage || isLoading) return;
        setIsLoading(true);
        setError(null);
        setResultImages([]);

        try {
            const base64Data = sourceImage.data.split(',')[1];
            const images = await editImage({
                prompt,
                base64Image: base64Data,
                mimeType: sourceImage.mimeType,
            });
            if (images.length > 0) {
                setResultImages(images);
                const historyItem: GenerationHistoryItem = { 
                    type: 'edit',
                    prompt, 
                    originalImage: sourceImage.data,
                    images, 
                    timestamp: Date.now(),
                };
                setGenerationHistory(prev => [historyItem, ...prev]);
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'حدث خطأ غير متوقع');
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleSelectHistoryItem = (item: GenerationHistoryItem) => {
        setError(null);
        setMode(item.type);
        setPrompt(item.prompt);
        setResultImages(item.images);

        if (item.type === 'edit' && item.originalImage) {
            const mimeType = item.originalImage.match(/data:(.*);base64,/)?.[1] || 'image/jpeg';
            setSourceImage({ data: item.originalImage, mimeType });
        } else {
            setSourceImage(null);
            setNumImages(item.numImages || 1);
            setAspectRatio((item.aspectRatio as AspectRatio) || '16:9');
            setStylePreset(item.stylePreset || 'none');
            setNegativePrompt(item.negativePrompt || '');
        }
    };
    
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (loadEvent) => {
                if (loadEvent.target?.result) {
                    setSourceImage({ data: loadEvent.target.result as string, mimeType: file.type });
                    setResultImages([]);
                    setError(null);
                }
            };
            reader.readAsDataURL(file);
        }
    };

    const getAspectRatioClass = (ratio: string) => {
        switch (ratio) {
            case '1:1': return 'aspect-square';
            case '9:16': return 'aspect-[9/16]';
            case '4:3': return 'aspect-[4/3]';
            case '3:4': return 'aspect-[3/4]';
            case '16:9':
            default:
                return 'aspect-video';
        }
    };

    const gridCols = resultImages.length > 1 ? 'grid-cols-2' : 'grid-cols-1';

    const renderMainContent = () => {
        if (isLoading) {
            return (
                <div className="text-center">
                    <Spinner size="lg"/>
                    <p className="mt-4 text-gray-300 font-medium">{loadingMessage}</p>
                </div>
            );
        }

        if (error) {
            return (
                <div className="text-center text-red-400 bg-red-900/30 p-4 rounded-lg border border-red-700">
                    <p><strong>خطأ:</strong></p>
                    <p>{error}</p>
                </div>
            );
        }

        if (resultImages.length > 0) {
            const containerAspectRatioClass = mode === 'generate' ? getAspectRatioClass(aspectRatio) : '';
            const downloadFilename = mode === 'generate' ? `pbc-image-${Date.now()}` : `pbc-edited-image-${Date.now()}`;

            return (
                <div className={`grid ${gridCols} gap-4 w-full max-w-4xl mx-auto p-4`}>
                    {resultImages.map((src, index) => (
                        <div key={index} className={`relative group ${containerAspectRatioClass} bg-gray-800 rounded-lg overflow-hidden flex justify-center items-center`}>
                            <img src={src} alt={`${prompt} - ${index + 1}`} className="w-full h-full object-contain" />
                            <a href={src} download={`${downloadFilename}-${index}.jpeg`} className="absolute bottom-2 right-2 bg-black bg-opacity-60 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity" aria-label="تحميل الصورة">
                               <Icon type="download" className="w-5 h-5"/>
                            </a>
                        </div>
                    ))}
                </div>
            );
        }
        
        if (mode === 'edit') {
            if (sourceImage) {
                return (
                    <div className="w-full max-w-md">
                        <p className="text-center text-gray-400 mb-2">الصورة الأصلية</p>
                        <img src={sourceImage.data} alt="Source for editing" className="rounded-lg max-h-[50vh] object-contain" />
                    </div>
                );
            }
            return (
                 <label htmlFor="image-upload" className="w-full max-w-lg cursor-pointer text-center text-gray-500 p-8 border-2 border-dashed border-gray-700 rounded-xl hover:bg-gray-800/50 hover:border-green-600 transition-colors">
                    <Icon type="image" className="w-20 h-20 mx-auto"/>
                    <p className="mt-2 text-lg font-semibold">ارفع صورة لتعديلها</p>
                    <p className="text-sm">اسحب وأفلت صورة هنا، أو انقر للتحديد.</p>
                    <input id="image-upload" type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
                </label>
            );
        }

        // Default for generate mode
        return (
            <div className="text-center text-gray-500 p-8 border-2 border-dashed border-gray-700 rounded-xl">
                <Icon type="image" className="w-20 h-20 mx-auto"/>
                <p className="mt-2 text-lg">ستظهر صورك المنشأة هنا</p>
                <p className="text-sm">ابدأ بكتابة وصف في الأسفل.</p>
            </div>
        );
    };

    return (
        <div className="flex flex-col md:flex-row h-full overflow-hidden bg-gray-900">
            {/* Main Content */}
            <main className="flex-1 flex flex-col p-4 md:p-6">
                 <header className="pb-4 flex-shrink-0">
                    <div className="flex border-b border-gray-800 mb-4">
                        <button onClick={() => setMode('generate')} className={`px-4 py-3 font-medium transition-colors text-lg ${mode === 'generate' ? 'border-b-2 border-green-500 text-white' : 'text-gray-400 hover:text-white'}`}>إنشاء</button>
                        <button onClick={() => setMode('edit')} className={`px-4 py-3 font-medium transition-colors text-lg ${mode === 'edit' ? 'border-b-2 border-green-500 text-white' : 'text-gray-400 hover:text-white'}`}>تعديل</button>
                    </div>
                     <h2 className="text-xl font-bold">{mode === 'generate' ? 'إنشاء الصور' : 'تعديل صورة'}</h2>
                    <p className="text-sm text-gray-400">{mode === 'generate' ? 'حوّل أفكارك إلى صور مرئية. صف ما تريد رؤيته بالتفصيل.' : 'ارفع صورة ووصف التعديلات التي تريدها.'}</p>
                </header>

                <div className="flex-1 flex items-center justify-center my-4 overflow-auto">
                     <div className="w-full h-full flex items-center justify-center">
                        {renderMainContent()}
                    </div>
                </div>

                <footer className="pt-4 mt-auto flex-shrink-0">
                    {mode === 'generate' && (
                        <div className="space-y-4 mb-4">
                            <div className="flex justify-center items-center gap-2 flex-wrap">
                                <span className="text-gray-400 font-medium">عدد الصور:</span>
                                {[1, 2, 4].map(num => (
                                    <button
                                        key={num}
                                        type="button"
                                        onClick={() => setNumImages(num)}
                                        disabled={isLoading}
                                        className={`px-4 py-2 rounded-md transition-colors text-sm font-bold ${
                                            numImages === num
                                                ? 'bg-green-600 text-white'
                                                : 'bg-gray-700 hover:bg-gray-600'
                                        }`}
                                    >
                                        {num}
                                    </button>
                                ))}
                            </div>
                            <div className="flex justify-center items-center gap-2 flex-wrap">
                                <span className="text-gray-400 font-medium">نسبة العرض إلى الارتفاع:</span>
                                {(['16:9', '1:1', '9:16', '4:3', '3:4'] as AspectRatio[]).map(ratio => (
                                    <button
                                        key={ratio}
                                        type="button"
                                        onClick={() => setAspectRatio(ratio)}
                                        disabled={isLoading}
                                        className={`px-4 py-2 rounded-md transition-colors text-sm font-bold ${
                                            aspectRatio === ratio
                                                ? 'bg-green-600 text-white'
                                                : 'bg-gray-700 hover:bg-gray-600'
                                        }`}
                                    >
                                        {ratio}
                                    </button>
                                ))}
                            </div>

                            <details className="bg-gray-800/50 border border-gray-700 rounded-lg">
                                <summary className="p-3 cursor-pointer font-medium text-gray-300 hover:text-white transition-colors">
                                    خيارات متقدمة
                                </summary>
                                <div className="p-4 border-t border-gray-700 space-y-4">
                                    <div>
                                        <label htmlFor="style-preset" className="block mb-2 text-sm font-medium text-gray-400">نمط الصورة</label>
                                        <select
                                            id="style-preset"
                                            value={stylePreset}
                                            onChange={(e) => setStylePreset(e.target.value)}
                                            disabled={isLoading}
                                            className="w-full bg-gray-700 border-gray-600 border rounded-lg p-2.5 focus:ring-green-500 focus:border-green-500 text-white placeholder-gray-500"
                                        >
                                            <option value="none">لا شيء</option>
                                            <option value="photographic">فوتوغرافي</option>
                                            <option value="digital art">فن رقمي</option>
                                            <option value="cinematic">سينمائي</option>
                                            <option value="anime">أنمي</option>
                                            <option value="fantasy">خيالي</option>
                                            <option value="low-poly">مضلعات قليلة (Low Poly)</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label htmlFor="negative-prompt" className="block mb-2 text-sm font-medium text-gray-400">الموجه السلبي (Negative Prompt)</label>
                                        <input
                                            type="text"
                                            id="negative-prompt"
                                            value={negativePrompt}
                                            onChange={(e) => setNegativePrompt(e.target.value)}
                                            placeholder="مثال: نص، تشوه، جودة سيئة"
                                            className="w-full bg-gray-700 border-gray-600 border rounded-lg p-2.5 focus:ring-green-500 focus:border-green-500 text-white placeholder-gray-500"
                                            disabled={isLoading}
                                        />
                                        <p className="text-xs text-gray-500 mt-1">صف العناصر التي لا تريد رؤيتها في الصورة.</p>
                                    </div>
                                </div>
                            </details>
                        </div>
                    )}
                     
                    {mode === 'generate' && (
                        <div className="text-center text-sm text-yellow-300 bg-yellow-900/40 rounded-md p-3 mb-4 border border-yellow-700">
                            <p><strong>ملاحظة هامة:</strong> قد لا يتمكن النموذج من إنشاء النصوص العربية بشكل دقيق. للحصول على أفضل النتائج، يُنصح بإنشاء الصورة بدون نص، ثم إضافة النص العربي لاحقًا باستخدام برامج التصميم المتخصصة.</p>
                        </div>
                    )}

                    <form onSubmit={(e) => { e.preventDefault(); mode === 'generate' ? handleGenerate() : handleEdit(); }} className="flex flex-col md:flex-row items-center gap-2">
                        <input
                            type="text"
                            value={prompt}
                            onChange={(e) => setPrompt(e.target.value)}
                            placeholder={mode === 'generate' ? "مثال: خلفية تجريدية بألوان العلم الفلسطيني..." : "مثال: أضف تأثير الإضاءة السينمائية..."}
                            className="flex-1 w-full bg-gray-800 border-gray-700 border rounded-lg p-3 focus:ring-green-500 focus:border-green-500 text-white placeholder-gray-500"
                            disabled={isLoading}
                        />
                        <button type="submit" disabled={isLoading || !prompt || (mode === 'edit' && !sourceImage) } className="w-full md:w-auto bg-green-600 text-white px-8 py-3 rounded-lg hover:bg-green-700 disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors font-bold">
                            {isLoading ? '...جاري العمل' : (mode === 'generate' ? 'إنشاء' : 'تعديل')}
                        </button>
                    </form>
                </footer>
            </main>

            {/* History Sidebar */}
            <aside className="w-full md:w-80 bg-gray-950 p-4 border-e border-gray-800 flex flex-col">
                <h3 className="text-lg font-bold mb-4 flex-shrink-0 text-white">الأعمال السابقة</h3>
                <div className="flex-1 overflow-y-auto space-y-3 pr-1">
                    {generationHistory.length === 0 ? (
                        <div className="text-center text-gray-500 mt-10">
                            <p>لا يوجد أعمال سابقة لعرضها.</p>
                            <p className="text-sm">ستظهر الصور التي تنشئها هنا.</p>
                        </div>
                    ) : (
                        generationHistory.map(item => (
                           <div key={item.timestamp} onClick={() => handleSelectHistoryItem(item)} className="cursor-pointer bg-gray-800 rounded-lg p-2 flex items-center gap-3 hover:bg-gray-700 transition-colors">
                               <img src={item.images[0]} alt={item.prompt} className="w-14 h-14 object-cover rounded-md flex-shrink-0 bg-gray-700" />
                               <div className="overflow-hidden">
                                   <p className="text-sm text-gray-200 truncate font-medium">{item.prompt}</p>
                                   {item.type === 'generate' ? (
                                     <p className="text-xs text-gray-400">{item.numImages || item.images.length} صور &bull; {item.aspectRatio || '16:9'}</p>
                                   ) : (
                                     <p className="text-xs text-green-400">صورة معدلة</p>
                                   )}
                               </div>
                           </div>
                        ))
                    )}
                </div>
            </aside>
        </div>
    );
};

export default ImageView;