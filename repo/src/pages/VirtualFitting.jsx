import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { Shirt, RotateCcw, Download, ChevronLeft, ChevronRight, Palette } from 'lucide-react';

const seasonColors = {
  '春季型': {
    bg: 'from-amber-50 to-orange-50',
    colors: ['#FFFFF0', '#FFDAB9', '#FFE4B5', '#90EE90', '#87CEEB', '#FF7F50', '#FF69B4', '#FFA07A'],
  },
  '夏季型': {
    bg: 'from-blue-50 to-indigo-50',
    colors: ['#FFB6C1', '#E6E6FA', '#B0C4DE', '#9DC183', '#D2B48C', '#8B0000', '#DDA0DD', '#87CEFA'],
  },
  '秋季型': {
    bg: 'from-orange-50 to-amber-50',
    colors: ['#FFFDD0', '#FF7518', '#FFDB58', '#228B22', '#B7410E', '#3D2B1F', '#CD853F', '#DAA520'],
  },
  '冬季型': {
    bg: 'from-slate-50 to-gray-100',
    colors: ['#FFFFFF', '#FF0000', '#0000FF', '#50C878', '#000000', '#C0C0C0', '#800080', '#FF1493'],
  },
};

const outfits = [
  {
    id: 1,
    name: '职业套装',
    occasion: '职场',
    items: [
      { name: '西装外套', color: '#2F4F4F', category: '上衣' },
      { name: '白色衬衫', color: '#FFFFFF', category: '内搭' },
      { name: '西裤', color: '#2F4F4F', category: '下装' },
      { name: '高跟鞋', color: '#000000', category: '鞋履' },
    ],
    image: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=400&h=600&fit=crop',
  },
  {
    id: 2,
    name: '休闲约会',
    occasion: '社交',
    items: [
      { name: '碎花连衣裙', color: '#FFB6C1', category: '连衣裙' },
      { name: '针织开衫', color: '#FFFFFF', category: '外套' },
      { name: '平底鞋', color: '#D2B48C', category: '鞋履' },
      { name: '链条包', color: '#C0C0C0', category: '配饰' },
    ],
    image: 'https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=400&h=600&fit=crop',
  },
  {
    id: 3,
    name: '正式晚宴',
    occasion: '正式',
    items: [
      { name: '晚礼服', color: '#8B0000', category: '礼服' },
      { name: '高跟鞋', color: '#000000', category: '鞋履' },
      { name: '手拿包', color: '#000000', category: '配饰' },
      { name: '珠宝项链', color: '#C0C0C0', category: '配饰' },
    ],
    image: 'https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=400&h=600&fit=crop',
  },
  {
    id: 4,
    name: '日常休闲',
    occasion: '休闲',
    items: [
      { name: 'T恤', color: '#FFFFFF', category: '上衣' },
      { name: '牛仔裤', color: '#4169E1', category: '下装' },
      { name: '运动鞋', color: '#FFFFFF', category: '鞋履' },
      { name: '棒球帽', color: '#000000', category: '配饰' },
    ],
    image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=400&h=600&fit=crop',
  },
];

export default function VirtualFitting() {
  const { clientId } = useParams();
  const [selectedSeason, setSelectedSeason] = useState('春季型');
  const [selectedOutfit, setSelectedOutfit] = useState(0);
  const [selectedItemColor, setSelectedItemColor] = useState({});

  const currentSeason = seasonColors[selectedSeason];
  const currentOutfit = outfits[selectedOutfit];

  const handleColorChange = (itemIndex, color) => {
    setSelectedItemColor({
      ...selectedItemColor,
      [`${selectedOutfit}-${itemIndex}`]: color,
    });
  };

  const handleNextOutfit = () => {
    setSelectedOutfit((prev) => (prev + 1) % outfits.length);
  };

  const handlePrevOutfit = () => {
    setSelectedOutfit((prev) => (prev - 1 + outfits.length) % outfits.length);
  };

  const handleReset = () => {
    setSelectedItemColor({});
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-800">虚拟试衣间</h1>
        <div className="flex items-center space-x-2">
          <Palette className="w-5 h-5 text-gray-500" />
          <select
            value={selectedSeason}
            onChange={(e) => setSelectedSeason(e.target.value)}
            className="input-field w-auto"
          >
            {Object.keys(seasonColors).map((season) => (
              <option key={season} value={season}>{season}</option>
            ))}
          </select>
        </div>
      </div>

      <div className={`bg-gradient-to-br ${currentSeason.bg} rounded-2xl p-8`}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
              <div className="relative">
                <img
                  src={currentOutfit.image}
                  alt={currentOutfit.name}
                  className="w-full h-96 object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4">
                  <div className="flex justify-between items-end">
                    <div>
                      <h2 className="text-2xl font-bold text-white">{currentOutfit.name}</h2>
                      <span className="inline-block mt-1 px-3 py-1 bg-white/20 backdrop-blur-sm rounded-full text-white text-sm">
                        {currentOutfit.occasion}
                      </span>
                    </div>
                    <div className="flex space-x-2">
                      <button
                        onClick={handlePrevOutfit}
                        className="p-2 bg-white/20 backdrop-blur-sm rounded-full text-white hover:bg-white/30 transition-all"
                      >
                        <ChevronLeft className="w-5 h-5" />
                      </button>
                      <button
                        onClick={handleNextOutfit}
                        className="p-2 bg-white/20 backdrop-blur-sm rounded-full text-white hover:bg-white/30 transition-all"
                      >
                        <ChevronRight className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-6">
                <h3 className="font-semibold text-gray-800 mb-4">单品搭配</h3>
                <div className="space-y-3">
                  {currentOutfit.items.map((item, index) => {
                    const currentColor = selectedItemColor[`${selectedOutfit}-${index}`] || item.color;
                    return (
                      <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center space-x-3">
                          <div
                            className="w-10 h-10 rounded-lg shadow-sm border border-gray-200"
                            style={{ backgroundColor: currentColor }}
                          />
                          <div>
                            <p className="font-medium text-gray-800">{item.name}</p>
                            <p className="text-xs text-gray-500">{item.category}</p>
                          </div>
                        </div>
                        <div className="flex space-x-1">
                          {currentSeason.colors.slice(0, 6).map((color, colorIndex) => (
                            <button
                              key={colorIndex}
                              onClick={() => handleColorChange(index, color)}
                              className={`w-6 h-6 rounded-full transition-transform hover:scale-110 ${
                                currentColor === color ? 'ring-2 ring-offset-2 ring-purple-500' : ''
                              }`}
                              style={{ backgroundColor: color }}
                              title={color}
                            />
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="flex space-x-3 mt-6">
                  <button onClick={handleReset} className="btn-secondary flex-1 flex items-center justify-center space-x-2">
                    <RotateCcw className="w-4 h-4" />
                    <span>重置配色</span>
                  </button>
                  <button className="btn-primary flex-1 flex items-center justify-center space-x-2">
                    <Download className="w-4 h-4" />
                    <span>保存搭配</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h3 className="font-semibold text-gray-800 mb-4">{selectedSeason}色板</h3>
              <div className="grid grid-cols-4 gap-3">
                {currentSeason.colors.map((color, index) => (
                  <div key={index} className="text-center">
                    <div
                      className="w-full aspect-square rounded-xl shadow-md mb-2"
                      style={{ backgroundColor: color }}
                    />
                    <p className="text-xs text-gray-500 font-mono">{color}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h3 className="font-semibold text-gray-800 mb-4">更多造型</h3>
              <div className="grid grid-cols-2 gap-3">
                {outfits.map((outfit, index) => (
                  <button
                    key={outfit.id}
                    onClick={() => setSelectedOutfit(index)}
                    className={`relative rounded-xl overflow-hidden aspect-[3/4] transition-all ${
                      selectedOutfit === index ? 'ring-2 ring-purple-500 ring-offset-2' : 'hover:opacity-90'
                    }`}
                  >
                    <img
                      src={outfit.image}
                      alt={outfit.name}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                    <div className="absolute bottom-2 left-2 right-2">
                      <p className="text-white text-xs font-medium truncate">{outfit.name}</p>
                      <p className="text-white/70 text-xs">{outfit.occasion}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
