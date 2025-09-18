import React from 'react';
import logo from '../assets/images/afrika-tikkun-logo.jpg';

export function Footer() {
  const currentYear = new Date().getFullYear();
  
  return (
    <footer className="app-footer w-full mt-auto">
      <div className="footer-gradient"></div>
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center">
          {/* Logo and Organization section */}
          <div className="flex items-center justify-center md:justify-start gap-4">
            <img src={logo} alt="Afrika Tikkun Logo" className="footer-logo h-16 w-auto" />
          </div>
          
          {/* Copyright section - moved to middle */}
          <div className="text-center">
            <p className="text-sm text-muted-foreground">© {currentYear} Afrika Tikkun. All rights reserved.</p>
          </div>
          
          {/* Legal links section */}
          <div className="text-center md:text-right">
            <div className="flex flex-wrap justify-center md:justify-end gap-x-4 gap-y-2">
              <a href="#" className="text-xs text-muted-foreground">Privacy Policy</a>
              <a href="#" className="text-xs text-muted-foreground">Terms of Service</a>
              <a href="#" className="text-xs text-muted-foreground">Contact Us</a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
