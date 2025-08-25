#!/usr/bin/env python3
"""
Quick debug test to see log extraction details
"""

import time
import subprocess
import threading
import signal
import sys

class QuickDebugTest:
    def __init__(self):
        self.bot_process = None
        self.monitoring_active = False
        
    def signal_handler(self, signum, frame):
        print("\n🛑 Test interrupted")
        self.stop_test()
        sys.exit(0)
        
    def start_bot(self):
        try:
            self.bot_process = subprocess.Popen(
                ['npm', 'start'],
                cwd='/root/solana-sniper-bot-v2',
                stdout=subprocess.PIPE,
                stderr=subprocess.STDOUT,
                universal_newlines=True,
                bufsize=1
            )
            return True
        except Exception as e:
            print(f"❌ Failed to start bot: {e}")
            return False
            
    def monitor_output(self):
        self.monitoring_active = True
        try:
            for line in iter(self.bot_process.stdout.readline, ''):
                if not self.monitoring_active:
                    break
                line = line.strip()
                if line:
                    print(f"BOT: {line}")
        except Exception as e:
            print(f"Monitor error: {e}")
            
    def run_test(self):
        print("🔍 Quick Debug Test (15 seconds)")
        signal.signal(signal.SIGINT, self.signal_handler)
        
        if not self.start_bot():
            return
            
        output_thread = threading.Thread(target=self.monitor_output)
        output_thread.daemon = True
        output_thread.start()
        
        time.sleep(15)
        self.stop_test()
        
    def stop_test(self):
        self.monitoring_active = False
        if self.bot_process:
            self.bot_process.terminate()
            
if __name__ == "__main__":
    test = QuickDebugTest()
    test.run_test()
