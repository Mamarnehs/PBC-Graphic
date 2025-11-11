import React from 'react';
import { Tool } from '../types';
import Icon from './common/Icon';

interface SidebarProps {
  selectedTool: Tool;
  onSelectTool: (tool: Tool) => void;
}

const tools = [
  { id: Tool.BRAINSTORM, name: 'توليد الأفكار', icon: 'brain' as const },
  { id: Tool.IMAGE_GEN, name: 'إنشاء الصور', icon: 'image' as const },
  { id: Tool.TEXT_HELPER, name: 'مساعد النصوص', icon: 'text' as const },
  { id: Tool.TECH_QA, name: 'أسئلة تقنية', icon: 'code' as const },
];

const Sidebar: React.FC<SidebarProps> = ({ selectedTool, onSelectTool }) => {
  return (
    <aside className="bg-gray-950 p-4 md:p-6 flex flex-col space-y-8 w-full md:w-64 lg:w-72 border-s border-gray-800">
      <div className="flex items-center space-s-4">
        <Icon type="pbc" className="w-12 h-12" />
        <div>
            <h1 className="text-xl font-bold text-white">مساعد المصمم</h1>
            <p className="text-sm text-gray-400">تلفزيون فلسطين - دائرة جرافيك البرامج</p>
        </div>
      </div>

      <nav className="flex-1">
        <ul className="space-y-2">
          {tools.map((tool) => (
            <li key={tool.id}>
              <button
                onClick={() => onSelectTool(tool.id)}
                className={`w-full flex items-center space-s-3 p-3 rounded-lg text-start transition-colors duration-200 ${
                  selectedTool === tool.id
                    ? 'bg-green-600 text-white shadow-lg'
                    : 'text-gray-300 hover:bg-gray-800'
                }`}
              >
                <Icon type={tool.icon} className="w-5 h-5"/>
                <span className="font-medium">{tool.name}</span>
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <div className="mt-auto text-center text-xs text-gray-500">
        <p>تصميم وتطوير محمد عمارنة 2025</p>
      </div>
    </aside>
  );
};

export default Sidebar;