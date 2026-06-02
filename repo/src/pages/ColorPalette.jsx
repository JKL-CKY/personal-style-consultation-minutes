import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Palette, Sun, Cloud, Leaf, Snowflake, Copy, Check, Info } from 'lucide-react';

const colorSeasons = {
  '春季型': {
    icon: Sun,
    description: '春季型人拥有温暖明亮的肤色，适合暖色调、明亮鲜艳的颜色。',
    characteristics: ['肤色偏暖，带黄调', '发色多为浅棕、金色', '眼色明亮，如浅棕、绿色', '适合明亮、温暖、鲜艳的颜色'],
    colors: [
      { name: '温暖象牙白', hex: '#FFFFF0', description: '适合作为基础色，提亮肤色' },
      { name: '蜜桃粉', hex: '#FFDAB9', description: '适合上衣、腮红，增添好气色' },
      { name: '杏黄色', hex: '#FFE4B5', description: '适合针织衫、连衣裙' },
      { name: '嫩绿色', hex: '#90EE90', description: '适合衬衫、配饰，清新活力' },
      { name: '天空蓝', hex: '#87CEEB', description: '适合牛仔裤、衬衫，清爽干净' },
      { name: '珊瑚红', hex: '#FF7F50', description: '适合口红、连衣裙，提亮气色' },
      { name: '暖橙色', hex: '#FFA500', description: '适合针织衫、配饰' },
      { name: '鹅黄色', hex: '#FFFF00', description: '适合外套、下装，明亮活泼' },
    ],
    avoid: ['冷灰色', '藏蓝色', '深紫色', '黑色'],
    makeup: {
      foundation: '暖色调象牙白',
      blush: '珊瑚粉、蜜桃色',
      eyeshadow: '金色、暖棕色、珊瑚色',
      lipstick: '珊瑚红、橙红色、桃粉色',
    },
  },
  '夏季型': {
    icon: Cloud,
    description: '夏季型人拥有柔和冷调的肤色，适合柔和、淡雅、带灰调的颜色。',
    characteristics: ['肤色偏冷，带粉调', '发色多为深棕、灰黑色', '眼色柔和，如深棕、灰色', '适合柔和、淡雅、雾面的颜色'],
    colors: [
      { name: '玫瑰粉', hex: '#FFB6C1', description: '适合针织衫、连衣裙，温柔优雅' },
      { name: '薰衣草紫', hex: '#E6E6FA', description: '适合上衣、配饰，浪漫梦幻' },
      { name: '雾霾蓝', hex: '#B0C4DE', description: '适合外套、衬衫，知性优雅' },
      { name: '鼠尾草绿', hex: '#9DC183', description: '适合针织衫、下装，清新自然' },
      { name: '灰褐色', hex: '#D2B48C', description: '适合西装、外套，高级质感' },
      { name: '酒红色', hex: '#8B0000', description: '适合晚装、口红，优雅复古' },
      { name: '灰粉色', hex: '#D8BFD8', description: '适合上衣、配饰' },
      { name: '深蓝色', hex: '#4169E1', description: '适合西装、连衣裙' },
    ],
    avoid: ['鲜艳橙色', '明亮黄色', '纯白色', '黑色'],
    makeup: {
      foundation: '冷色调自然色',
      blush: '玫瑰粉、豆沙色',
      eyeshadow: '灰紫色、灰褐色、粉色',
      lipstick: '玫瑰红、豆沙色、浆果色',
    },
  },
  '秋季型': {
    icon: Leaf,
    description: '秋季型人拥有温暖浓郁的肤色，适合大地色系、浓郁温暖的颜色。',
    characteristics: ['肤色偏暖，带金调', '发色多为深棕、红棕色', '眼色深邃，如深棕、琥珀色', '适合浓郁、温暖、大地色系'],
    colors: [
      { name: '奶油白', hex: '#FFFDD0', description: '适合作为基础色，温暖柔和' },
      { name: '南瓜橙', hex: '#FF7518', description: '适合针织衫、连衣裙，温暖活力' },
      { name: '芥末黄', hex: '#FFDB58', description: '适合外套、配饰，复古时尚' },
      { name: '森林绿', hex: '#228B22', description: '适合西装、大衣，高级质感' },
      { name: '铁锈红', hex: '#B7410E', description: '适合口红、外套，复古优雅' },
      { name: '深棕色', hex: '#3D2B1F', description: '适合西装、皮鞋，经典百搭' },
      { name: '驼色', hex: '#C19A6B', description: '适合大衣、外套，经典高级' },
      { name: '橄榄绿', hex: '#556B2F', description: '适合风衣、下装' },
    ],
    avoid: ['冷蓝色', '亮粉色', '纯白色', '银灰色'],
    makeup: {
      foundation: '暖色调自然色',
      blush: '砖红色、南瓜色',
      eyeshadow: '金棕色、大地色、古铜色',
      lipstick: '南瓜色、砖红色、土棕色',
    },
  },
  '冬季型': {
    icon: Snowflake,
    description: '冬季型人拥有冷白或深色调的肤色，适合高对比度、纯正鲜艳的颜色。',
    characteristics: ['肤色偏冷，或深色调', '发色多为黑色、深棕色', '眼色明亮对比强，如黑色、深棕', '适合纯正、鲜艳、高对比的颜色'],
    colors: [
      { name: '纯白色', hex: '#FFFFFF', description: '适合衬衫、T恤，干净利落' },
      { name: '正红色', hex: '#FF0000', description: '适合口红、连衣裙，气场全开' },
      { name: '宝蓝色', hex: '#0000FF', description: '适合西装、大衣，高级优雅' },
      { name: '翠绿色', hex: '#50C878', description: '适合连衣裙、配饰，清新亮眼' },
      { name: '纯黑色', hex: '#000000', description: '适合西装、大衣，经典百搭' },
      { name: '银灰色', hex: '#C0C0C0', description: '适合配饰、鞋子，时尚前卫' },
      { name: '艳紫色', hex: '#800080', description: '适合晚装、配饰' },
      { name: '玫红色', hex: '#FF1493', description: '适合连衣裙、口红' },
    ],
    avoid: ['米黄色', '浅棕色', '灰粉色', '大地色系'],
    makeup: {
      foundation: '冷色调瓷白色',
      blush: '玫粉色、正红色',
      eyeshadow: '黑色、银灰色、宝蓝色',
      lipstick: '正红色、玫红色、浆果色',
    },
  },
};

export default function ColorPalette() {
  const [searchParams] = useSearchParams();
  const seasonFromQuery = searchParams.get('season');
  const [selectedSeason, setSelectedSeason] = useState(seasonFromQuery || '春季型');
  const [copiedColor, setCopiedColor] = useState(null);

  const seasonData = colorSeasons[selectedSeason];
  const SeasonIcon = seasonData.icon;

  const copyToClipboard = (hex) => {
    navigator.clipboard.writeText(hex);
    setCopiedColor(hex);
    setTimeout(() => setCopiedColor(null), 2000);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-800">色彩季型分析</h1>
        <div className="flex items-center space-x-2">
          <Palette className="w-5 h-5 text-gray-500" />
          <select
            value={selectedSeason}
            onChange={(e) => setSelectedSeason(e.target.value)}
            className="input-field w-auto"
          >
            {Object.keys(colorSeasons).map((season) => (
              <option key={season} value={season}>{season}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="card">
            <div className="flex items-center space-x-4 mb-4">
              <div className="w-16 h-16 bg-gradient-to-br from-purple-100 to-pink-100 rounded-2xl flex items-center justify-center">
                <SeasonIcon className="w-8 h-8 text-purple-600" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-800">{selectedSeason}</h2>
                <p className="text-gray-600">{seasonData.description}</p>
              </div>
            </div>

            <div className="mb-6">
              <h3 className="font-semibold text-gray-800 mb-3 flex items-center space-x-2">
                <Info className="w-4 h-4" />
                <span>特征判断</span>
              </h3>
              <div className="grid grid-cols-2 gap-3">
                {seasonData.characteristics.map((char, index) => (
                  <div key={index} className="flex items-start space-x-2 p-3 bg-gray-50 rounded-lg">
                    <div className="w-2 h-2 bg-purple-500 rounded-full mt-2 flex-shrink-0" />
                    <span className="text-gray-700 text-sm">{char}</span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="font-semibold text-gray-800 mb-4">推荐色板</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {seasonData.colors.map((color, index) => (
                  <div
                    key={index}
                    className="group bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-all"
                  >
                    <div
                      className="w-full h-24 cursor-pointer relative"
                      style={{ backgroundColor: color.hex }}
                      onClick={() => copyToClipboard(color.hex)}
                    >
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-all flex items-center justify-center">
                        {copiedColor === color.hex ? (
                          <Check className="w-6 h-6 text-white" />
                        ) : (
                          <Copy className="w-5 h-5 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                        )}
                      </div>
                    </div>
                    <div className="p-3">
                      <p className="font-medium text-gray-800 text-sm">{color.name}</p>
                      <p className="text-xs text-gray-500 font-mono">{color.hex}</p>
                      <p className="text-xs text-gray-400 mt-1">{color.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="card">
            <h3 className="font-semibold text-gray-800 mb-4">妆容建议</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {Object.entries(seasonData.makeup).map(([key, value]) => {
                const labels = {
                  foundation: '底妆',
                  blush: '腮红',
                  eyeshadow: '眼影',
                  lipstick: '口红',
                };
                return (
                  <div key={key} className="p-4 bg-gray-50 rounded-xl">
                    <p className="text-sm font-medium text-gray-500 mb-1">{labels[key]}</p>
                    <p className="text-gray-800">{value}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="card">
            <h3 className="font-semibold text-gray-800 mb-4">色彩季型对比</h3>
            <div className="space-y-3">
              {Object.entries(colorSeasons).map(([season, data]) => {
                const Icon = data.icon;
                return (
                  <button
                    key={season}
                    onClick={() => setSelectedSeason(season)}
                    className={`w-full flex items-center space-x-3 p-3 rounded-xl transition-all ${
                      selectedSeason === season
                        ? 'bg-purple-50 border-2 border-purple-200'
                        : 'bg-gray-50 border-2 border-transparent hover:bg-gray-100'
                    }`}
                  >
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                      selectedSeason === season ? 'bg-purple-100' : 'bg-white'
                    }`}>
                      <Icon className={`w-5 h-5 ${
                        selectedSeason === season ? 'text-purple-600' : 'text-gray-500'
                      }`} />
                    </div>
                    <div className="flex-1 text-left">
                      <p className={`font-medium ${
                        selectedSeason === season ? 'text-purple-700' : 'text-gray-700'
                      }`}>
                        {season}
                      </p>
                      <div className="flex space-x-1 mt-1">
                        {data.colors.slice(0, 4).map((color, index) => (
                          <div
                            key={index}
                            className="w-4 h-4 rounded-full"
                            style={{ backgroundColor: color.hex }}
                          />
                        ))}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="card bg-red-50 border border-red-100">
            <h3 className="font-semibold text-red-800 mb-3">应避免的颜色</h3>
            <div className="flex flex-wrap gap-2">
              {seasonData.avoid.map((color, index) => (
                <span
                  key={index}
                  className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-sm"
                >
                  {color}
                </span>
              ))}
            </div>
          </div>

          <div className="card">
            <h3 className="font-semibold text-gray-800 mb-3">搭配建议</h3>
            <div className="space-y-3">
              {[
                { label: '同色系搭配', desc: '使用同一色系的深浅变化' },
                { label: '邻近色搭配', desc: '使用色环上相邻的颜色' },
                { label: '点缀色搭配', desc: '用小面积亮色点缀整体' },
              ].map((tip, index) => (
                <div key={index} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                  <div className="w-6 h-6 bg-purple-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-purple-600 text-xs font-bold">{index + 1}</span>
                  </div>
                  <div>
                    <p className="font-medium text-gray-800 text-sm">{tip.label}</p>
                    <p className="text-xs text-gray-500">{tip.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
