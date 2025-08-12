'use client';

import React, { useState } from 'react';
import { Bell, BellOff, Volume2, VolumeX, Settings, CheckCircle2, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { motion } from 'framer-motion';

interface OrderNotificationSettingsProps {
  notificationsEnabled: boolean;
  soundEnabled: boolean;
  onSoundToggle: (enabled: boolean) => void;
  onRequestPermission: () => Promise<boolean>;
  onTestNotification?: () => void;
}

export default function OrderNotificationSettings({
  notificationsEnabled,
  soundEnabled,
  onSoundToggle,
  onRequestPermission,
  onTestNotification
}: OrderNotificationSettingsProps) {
  const [isRequesting, setIsRequesting] = useState(false);

  const handleRequestPermission = async () => {
    setIsRequesting(true);
    try {
      await onRequestPermission();
    } finally {
      setIsRequesting(false);
    }
  };

  const testNotification = () => {
    if (onTestNotification) {
      onTestNotification();
    } else {
      // Default test
      if (notificationsEnabled && 'Notification' in window) {
        new Notification('Test varsling! 🧪', {
          body: 'Dette er en test av varslingssystemet',
          icon: '/favicon.ico',
          tag: 'test-notification'
        });
      }
      
      // Test sound
      if (soundEnabled) {
        try {
          const audio = new Audio('/notification-sound.mp3');
          audio.volume = 0.5;
          audio.play().catch(() => {
            // Fallback to beep
                         const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
             const context = new AudioContextClass();
            const oscillator = context.createOscillator();
            const gainNode = context.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(context.destination);
            
            oscillator.frequency.value = 800;
            oscillator.type = 'sine';
            
            gainNode.gain.setValueAtTime(0.2, context.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, context.currentTime + 0.3);
            
            oscillator.start(context.currentTime);
            oscillator.stop(context.currentTime + 0.3);
          });
        } catch (error) {
          console.error('Failed to play test sound:', error);
        }
      }
    }
  };

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Bell className="h-5 w-5" />
          <span>Ordre-varslinger</span>
        </CardTitle>
        <CardDescription>
          Konfigurer hvordan du vil motta varsler om nye bestillinger
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Browser Notifications */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              {notificationsEnabled ? (
                <Bell className="h-4 w-4 text-green-600" />
              ) : (
                <BellOff className="h-4 w-4 text-gray-400" />
              )}
              <Label className="font-medium">Browser-varslinger</Label>
            </div>
            {notificationsEnabled ? (
              <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                <CheckCircle2 className="h-3 w-3 mr-1" />
                Aktivert
              </Badge>
            ) : (
              <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">
                <AlertCircle className="h-3 w-3 mr-1" />
                Deaktivert
              </Badge>
            )}
          </div>
          
          {!notificationsEnabled && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
              <p className="text-sm text-yellow-800 mb-3">
                Aktiver browser-varslinger for å få popup-meldinger når nye bestillinger kommer inn.
              </p>
              <Button
                onClick={handleRequestPermission}
                disabled={isRequesting}
                size="sm"
                className="w-full"
              >
                {isRequesting ? (
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    className="h-4 w-4 mr-2"
                  >
                    <Settings className="h-4 w-4" />
                  </motion.div>
                ) : (
                  <Bell className="h-4 w-4 mr-2" />
                )}
                Aktiver varslinger
              </Button>
            </div>
          )}
        </div>

        {/* Sound Notifications */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              {soundEnabled ? (
                <Volume2 className="h-4 w-4 text-blue-600" />
              ) : (
                <VolumeX className="h-4 w-4 text-gray-400" />
              )}
              <Label htmlFor="sound-toggle" className="font-medium">
                Lydvarsling
              </Label>
            </div>
                         <input
               id="sound-toggle"
               type="checkbox"
               checked={soundEnabled}
               onChange={(e) => onSoundToggle(e.target.checked)}
               className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
             />
          </div>
          <p className="text-sm text-gray-600">
            Spill av en lyd når nye bestillinger kommer inn
          </p>
        </div>

        {/* Test Button */}
        <div className="pt-4 border-t">
          <Button
            onClick={testNotification}
            variant="outline"
            className="w-full"
            disabled={!notificationsEnabled && !soundEnabled}
          >
            🧪 Test varsling
          </Button>
          <p className="text-xs text-gray-500 text-center mt-2">
            Tester både lyd og popup-varsling
          </p>
        </div>

        {/* Status Info */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
          <h4 className="font-medium text-blue-900 mb-2">Slik fungerer det:</h4>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• Sjekker for nye ordrer hvert 30. sekund</li>
            <li>• Popup-varsling vises øverst på skjermen</li>
            <li>• Lydvarsling spilles av automatisk</li>
            <li>• Varslinger lukkes automatisk etter 10 sekunder</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
} 