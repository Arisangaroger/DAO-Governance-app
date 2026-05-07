'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { cn, formatAddress } from '@/lib/utils';
import { useWallet, useNotifications } from '@/hooks';
import { Bell, Menu, X, Zap, ChevronDown, LogOut, Copy, ExternalLink } from 'lucide-react';
import { useDAOStore } from '@/lib/store';
import { formatDistanceToNow } from 'date-fns';

const navLinks = [
  { href: '/', label: 'Dashboard' },
  { href: '/proposals', label: 'Proposals' },
  { href: '/create', label: 'New Proposal' },
];

function NotificationPanel({ onClose }: { onClose: () => void }) {
  const { notifications, markAllNotificationsRead, markNotificationRead } = useNotifications();

  return (
    <div className="absolute right-0 top-full mt-2 w-96 bg-dao-card border border-dao-border rounded-2xl shadow-dao-lg overflow-hidden z-50">
      <div className="flex items-center justify-between px-4 py-3 border-b border-dao-border">
        <h3 className="font-semibold text-dao-text text-sm">Notifications</h3>
        <button
          onClick={markAllNotificationsRead}
          className="text-xs text-dao-accent hover:text-dao-text transition-colors"
        >
          Mark all read
        </button>
      </div>
      <div className="max-h-80 overflow-y-auto divide-y divide-dao-border/50">
        {notifications.length === 0 ? (
          <p className="text-dao-muted text-sm text-center py-8">No notifications</p>
        ) : (
          notifications.map((n) => (
            <div
              key={n.id}
              onClick={() => markNotificationRead(n.id)}
              className={cn(
                'px-4 py-3 hover:bg-dao-surface cursor-pointer transition-colors',
                !n.read && 'bg-dao-accent/3'
              )}
            >
              <div className="flex items-start gap-3">
                <span className={cn(
                  'w-2 h-2 rounded-full mt-1.5 shrink-0',
                  n.type === 'success' ? 'bg-dao-yes' :
                  n.type === 'warning' ? 'bg-dao-warn' :
                  n.type === 'error' ? 'bg-dao-no' : 'bg-dao-accent'
                )} />
                <div className="flex-1 min-w-0">
                  <p className="text-dao-text text-sm font-medium">{n.title}</p>
                  <p className="text-dao-muted text-xs mt-0.5 leading-relaxed">{n.message}</p>
                  <p className="text-dao-subtle text-xs mt-1">
                    {formatDistanceToNow(n.timestamp, { addSuffix: true })}
                  </p>
                </div>
                {!n.read && (
                  <div className="w-1.5 h-1.5 rounded-full bg-dao-accent shrink-0 mt-1.5" />
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function WalletMenu({ address, onDisconnect }: { address: string; onDisconnect: () => void }) {
  const [copied, setCopied] = useState(false);

  const copyAddress = () => {
    navigator.clipboard.writeText(address);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="absolute right-0 top-full mt-2 w-56 bg-dao-card border border-dao-border rounded-2xl shadow-dao-lg overflow-hidden z-50">
      <div className="px-4 py-3 border-b border-dao-border">
        <p className="text-dao-muted text-xs">Connected</p>
        <p className="text-dao-text font-mono text-sm mt-0.5">{formatAddress(address, 8)}</p>
      </div>
      <div className="p-2">
        <button
          onClick={copyAddress}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-dao-muted hover:text-dao-text hover:bg-dao-surface transition-colors"
        >
          <Copy size={14} />
          {copied ? 'Copied!' : 'Copy address'}
        </button>
        <a
          href={`https://etherscan.io/address/${address}`}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-dao-muted hover:text-dao-text hover:bg-dao-surface transition-colors"
        >
          <ExternalLink size={14} />
          View on Etherscan
        </a>
        <button
          onClick={onDisconnect}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-dao-no hover:bg-dao-no/10 transition-colors"
        >
          <LogOut size={14} />
          Disconnect
        </button>
      </div>
    </div>
  );
}

export function Header() {
  const pathname = usePathname();
  const { address, isConnected, connect, disconnect, votingPower } = useWallet();
  const { unreadCount } = useNotifications();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [walletOpen, setWalletOpen] = useState(false);

  const closeAll = () => {
    setNotifOpen(false);
    setWalletOpen(false);
  };

  return (
    <>
      {/* Backdrop */}
      {(notifOpen || walletOpen) && (
        <div className="fixed inset-0 z-40" onClick={closeAll} />
      )}

      <header className="sticky top-0 z-50 bg-dao-bg/80 backdrop-blur-xl border-b border-dao-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="w-8 h-8 rounded-lg bg-dao-accent flex items-center justify-center group-hover:bg-dao-accent/80 transition-colors shadow-accent">
                <Zap size={16} className="text-white" fill="currentColor" />
              </div>
              <span className="font-bold text-dao-text text-lg tracking-tight">
                Nexus <span className="text-dao-accent">DAO</span>
              </span>
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden md:flex items-center gap-1">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    'px-4 py-2 rounded-lg text-sm font-medium transition-all',
                    pathname === link.href
                      ? 'bg-dao-accent/15 text-dao-accent'
                      : 'text-dao-muted hover:text-dao-text hover:bg-dao-card'
                  )}
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            {/* Right section */}
            <div className="flex items-center gap-2">
              {/* Notifications */}
              <div className="relative">
                <button
                  onClick={() => { setNotifOpen(!notifOpen); setWalletOpen(false); }}
                  className={cn(
                    'relative w-9 h-9 rounded-xl flex items-center justify-center transition-colors',
                    notifOpen ? 'bg-dao-card text-dao-accent' : 'text-dao-muted hover:text-dao-text hover:bg-dao-card'
                  )}
                >
                  <Bell size={18} />
                  {unreadCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-dao-accent text-white text-[9px] font-bold flex items-center justify-center">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </button>
                {notifOpen && <NotificationPanel onClose={() => setNotifOpen(false)} />}
              </div>

              {/* Wallet */}
              {isConnected && address ? (
                <div className="relative">
                  <button
                    onClick={() => { setWalletOpen(!walletOpen); setNotifOpen(false); }}
                    className="flex items-center gap-2 bg-dao-card border border-dao-border rounded-xl px-3 py-2 text-sm hover:border-dao-border-light transition-colors"
                  >
                    <div className="w-5 h-5 rounded-full bg-gradient-to-br from-dao-accent to-purple-500" />
                    <span className="text-dao-text font-medium font-mono hidden sm:block">
                      {formatAddress(address)}
                    </span>
                    <span className="text-dao-accent text-xs font-semibold hidden sm:block">
                      {votingPower} GT
                    </span>
                    <ChevronDown size={14} className="text-dao-muted" />
                  </button>
                  {walletOpen && <WalletMenu address={address} onDisconnect={disconnect} />}
                </div>
              ) : (
                <button
                  onClick={connect}
                  className="bg-dao-accent hover:bg-dao-accent/90 text-white font-semibold text-sm px-4 py-2 rounded-xl transition-all shadow-accent hover:shadow-accent hover:scale-[1.02] active:scale-[0.98]"
                >
                  Connect Wallet
                </button>
              )}

              {/* Mobile menu toggle */}
              <button
                onClick={() => setMobileOpen(!mobileOpen)}
                className="md:hidden w-9 h-9 rounded-xl flex items-center justify-center text-dao-muted hover:text-dao-text hover:bg-dao-card transition-colors"
              >
                {mobileOpen ? <X size={18} /> : <Menu size={18} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile nav */}
        {mobileOpen && (
          <div className="md:hidden border-t border-dao-border bg-dao-bg px-4 py-3 space-y-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  'block px-4 py-2.5 rounded-xl text-sm font-medium transition-colors',
                  pathname === link.href
                    ? 'bg-dao-accent/15 text-dao-accent'
                    : 'text-dao-muted hover:text-dao-text hover:bg-dao-card'
                )}
              >
                {link.label}
              </Link>
            ))}
          </div>
        )}
      </header>
    </>
  );
}
