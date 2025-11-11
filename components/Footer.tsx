
import React from 'react';
import { ShieldCheck } from 'lucide-react';

const Footer: React.FC = () => {
  return (
    <footer className="border-t border-gray-200/10 dark:border-gray-800/50">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex flex-col md:flex-row items-center gap-4">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Copyright © {new Date().getFullYear()} XRY AI Images. All rights reserved.
            </p>
            <div className="flex items-center gap-2 text-xs text-gray-400 dark:text-gray-500 border border-gray-200 dark:border-gray-700 rounded-full px-3 py-1">
              <ShieldCheck size={14} className="text-green-500"/>
              <span>Secure by XZ RAJYT</span>
            </div>
          </div>
          <div className="flex gap-6">
            <a href="#" className="text-sm text-gray-500 dark:text-gray-400 hover:text-indigo-500 transition-colors">
              Terms
            </a>
            <a href="#" className="text-sm text-gray-500 dark:text-gray-400 hover:text-indigo-500 transition-colors">
              Privacy
            </a>
            <a href="mailto:xrroot12@gmail.com" className="text-sm text-gray-500 dark:text-gray-400 hover:text-indigo-500 transition-colors">
              Contact
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;