import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Zap,
  Maximize2,
  Minimize2,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  FileText,
} from 'lucide-react';

type WireNet = 'all' | 'power' | 'uart' | 'spi' | 'analog' | 'digital';

interface PinConnection {
  pin: string;
  label: string;
  targetComponent: string;
  targetPin: string;
  voltage: string;
  net: WireNet;
  note?: string;
}

interface CircuitComponent {
  id: string;
  name: string;
  type: string;
  voltage: string;
  role: string;
  x: number;
  y: number;
  width: number;
  height: number;
  pins: PinConnection[];
}

export const CircuitDiagramViewer: React.FC = () => {
  const [activeNet, setActiveNet] = useState<WireNet>('all');
  const [selectedCompId, setSelectedCompId] = useState<string>('esp32');
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  useEffect(() => {
    if (!isFullscreen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsFullscreen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isFullscreen]);

  // Components based strictly on SafeBreath V3 Firmware f3.0rev4.0 source pinout
  const components: CircuitComponent[] = [
    {
      id: 'esp32',
      name: 'ESP32 DevKit (dev_master)',
      type: 'ESP32-WROOM-32 · UART0/1/2 · SPI TFT · 5x TTP223',
      voltage: '3.3V Logic / 5V VIN',
      role: 'dev_master: UART0 to nano_node (GPIO 3 RX0 / 1 TX0 @ 115200, USB-UART pins), UART1 to cam_gateway (GPIO 23 RX1 / 22 TX1 @ 115200), UART2 to ZE07-CO (GPIO 16 RX2 / 17 TX2 @ 9600), ST7789 SPI (18/19/14/21, CS -1, BLK 3.3V), 5x TTP223 (25/26/27/32/33 active-HIGH w/ int. pulldowns), buzzer (13).',
      x: 340,
      y: 170,
      width: 250,
      height: 330,
      pins: [
        { pin: 'GPIO 18 / 19', label: 'ST7789 SPI SCK / MOSI (SDA)', targetComponent: 'st7789', targetPin: 'SCK / SDA', voltage: '3.3V SPI', net: 'spi', note: '240x240 ST7789 SPI clock & data' },
        { pin: 'GPIO 14 / 21', label: 'ST7789 DC / RES (CS = -1)', targetComponent: 'st7789', targetPin: 'DC / RES', voltage: '3.3V SPI Ctrl', net: 'spi', note: 'CS unused (-1); BLK connected to 3.3V' },
        { pin: 'GPIO 25 / 26 / 27', label: 'Touch UP / DOWN / LEFT', targetComponent: 'ttp223', targetPin: 'UP, DOWN, LEFT', voltage: '3.3V Active-HIGH', net: 'digital', note: 'Active-HIGH inputs with ESP32 internal pull-downs' },
        { pin: 'GPIO 32 / 33', label: 'Touch RIGHT / SELECT', targetComponent: 'ttp223', targetPin: 'RIGHT, SELECT', voltage: '3.3V Active-HIGH', net: 'digital', note: 'Active-HIGH inputs with ESP32 internal pull-downs' },
        { pin: 'GPIO 13', label: 'Local Buzzer (High / Low)', targetComponent: 'buzzer', targetPin: 'Buzzer Input', voltage: '3.3V Digital', net: 'digital', note: 'Drives local warning buzzer offline' },
        { pin: 'GPIO 3 (RX0) / 1 (TX0)', label: 'nano_node UART0 (115200)', targetComponent: 'arduino-nano', targetPin: 'D1 (TX) / D0 (RX)', voltage: '3.3V (5V Div)', net: 'uart', note: 'USB-UART pins: unplug to flash/open serial monitor; use divider/level shifter on Nano D1->GPIO3' },
        { pin: 'GPIO 23 (RX1) / 22 (TX1)', label: 'cam_gateway UART1 (115200)', targetComponent: 'esp32-cam', targetPin: 'U0T GPIO1 / U0R GPIO3', voltage: '3.3V UART1', net: 'uart', note: 'Crossed link to cam_gateway USB-UART pins (U0T/U0R)' },
        { pin: 'GPIO 16 (RX2) / 17 (TX2)', label: 'ZE07-CO UART2 (9600)', targetComponent: 'ze07-co', targetPin: 'TX / RX', voltage: '3.3V UART2', net: 'uart', note: 'Dedicated electrochemical Carbon Monoxide data link' },
        { pin: 'VIN / GND', label: 'IP5310 5V Bus & Common GND', targetComponent: 'power-rail', targetPin: '5V / Common GND', voltage: '+5.0V / 0V', net: 'power', note: 'Powered via 4x 18650 (1S4P) + IP5310; common GND across all 3 boards' }
      ]
    },
    {
      id: 'arduino-nano',
      name: 'Arduino Nano (nano_node)',
      type: 'ATmega328P, 5V · Sensors & RNG Seed',
      voltage: '5V DC Logic',
      role: 'nano_node: reads MQ-135 (A0), MQ-6 (A1), DHT22 (D2); leaves A2–A5 floating (read only to seed RNG); crossed 115200 Serial UART: D1 (TX) -> 5V/3.3V divider -> dev_master GPIO 3 (RX0) & D0 (RX) <- GPIO 1 (TX0).',
      x: 40,
      y: 190,
      width: 220,
      height: 270,
      pins: [
        { pin: 'A0', label: 'MQ-135 Analog Out', targetComponent: 'mq-135', targetPin: 'Analog Out', voltage: '0–5V Analog', net: 'analog', note: 'Broad-response air-quality channel' },
        { pin: 'A1', label: 'MQ-6 Analog Out', targetComponent: 'mq-6', targetPin: 'Analog Out', voltage: '0–5V Analog', net: 'analog', note: 'LPG-oriented combustible gas channel' },
        { pin: 'D2', label: 'DHT22 Data (1-Wire)', targetComponent: 'dht22', targetPin: 'DATA', voltage: '5V 1-Wire', net: 'digital', note: 'Ambient temperature & relative humidity' },
        { pin: 'A2–A5', label: 'Not Connected (Floating)', targetComponent: 'internal', targetPin: 'Floating Pins', voltage: 'Unconnected', net: 'analog', note: 'Read solely to seed RNG — leave floating' },
        { pin: 'D1 (TX) / D0 (RX)', label: 'Serial -> dev_master (115200)', targetComponent: 'esp32', targetPin: 'GPIO 3 (RX0) / 1 (TX0)', voltage: '5V ⇄ 3.3V Div', net: 'uart', note: 'Use 5V->3.3V divider/level shifter on D1->GPIO3; unplug to flash' },
        { pin: '5V / GND', label: '5V Rail & Common GND', targetComponent: 'power-rail', targetPin: '5V / Common GND', voltage: '+5.0V / 0V', net: 'power' }
      ]
    },
    {
      id: 'esp32-cam',
      name: 'ESP32-CAM (cam_gateway)',
      type: 'Wi-Fi · 1-Bit SD_MMC · GPIO 4 Flash OFF',
      voltage: '5V Supply / Common GND',
      role: 'cam_gateway: U0T (GPIO 1) -> dev_master GPIO 23 (RX1) & U0R (GPIO 3) <- GPIO 22 (TX1) @ 115200 (USB-UART pins; unplug to flash/monitor). MicroSD runs 1-bit mode (GPIO 14, 15, 2) so Flash LED GPIO 4 stays free and forced OFF. Camera never initialized.',
      x: 650,
      y: 205,
      width: 215,
      height: 165,
      pins: [
        { pin: 'U0T (GPIO 1)', label: 'Gateway TX -> dev_master RX1', targetComponent: 'esp32', targetPin: 'GPIO 23 (RX1)', voltage: '3.3V UART', net: 'uart', note: 'USB-UART pin — unplug to flash/open serial monitor' },
        { pin: 'U0R (GPIO 3)', label: 'Gateway RX <- dev_master TX1', targetComponent: 'esp32', targetPin: 'GPIO 22 (TX1)', voltage: '3.3V UART', net: 'uart', note: 'USB-UART pin — unplug to flash/open serial monitor' },
        { pin: 'GPIO 14, 15, 2', label: 'Onboard MicroSD (1-Bit SD_MMC)', targetComponent: 'internal', targetPin: 'CLK 14 · CMD 15 · D0 2', voltage: '3.3V SD Bus', net: 'spi', note: '1-bit SD_MMC leaves GPIO 4 free' },
        { pin: 'GPIO 4', label: 'Onboard Flash LED (Forced OFF)', targetComponent: 'internal', targetPin: 'Forced LOW / OFF', voltage: '3.3V Digital', net: 'digital', note: 'Explicitly forced OFF; camera sensor never initialized' },
        { pin: '5V / GND', label: 'Power & Common GND', targetComponent: 'power-rail', targetPin: '5V / Common GND', voltage: '+5.0V / 0V', net: 'power' }
      ]
    },
    {
      id: 'ttp223',
      name: '5x TTP223 Capacitive Buttons',
      type: 'UP, DOWN, LEFT, RIGHT, SELECT (f3.0rev4.0)',
      voltage: '3.3V Active-HIGH',
      role: 'Five capacitive touch modules configured as active-HIGH inputs with ESP32 internal pulldowns: UP (GPIO 25), DOWN (GPIO 26), LEFT (GPIO 27), RIGHT (GPIO 32), SELECT (GPIO 33).',
      x: 650,
      y: 390,
      width: 215,
      height: 115,
      pins: [
        { pin: 'UP', label: 'Capacitive Key #1', targetComponent: 'esp32', targetPin: 'GPIO 25', voltage: 'Active-HIGH (Int. PD)', net: 'digital' },
        { pin: 'DOWN', label: 'Capacitive Key #2', targetComponent: 'esp32', targetPin: 'GPIO 26', voltage: 'Active-HIGH (Int. PD)', net: 'digital' },
        { pin: 'LEFT', label: 'Capacitive Key #3', targetComponent: 'esp32', targetPin: 'GPIO 27', voltage: 'Active-HIGH (Int. PD)', net: 'digital' },
        { pin: 'RIGHT', label: 'Capacitive Key #4', targetComponent: 'esp32', targetPin: 'GPIO 32', voltage: 'Active-HIGH (Int. PD)', net: 'digital' },
        { pin: 'SELECT', label: 'Capacitive Key #5', targetComponent: 'esp32', targetPin: 'GPIO 33', voltage: 'Active-HIGH (Int. PD)', net: 'digital' }
      ]
    },
    {
      id: 'ze07-co',
      name: 'Winsen ZE07-CO Electrochemical Sensor',
      type: 'Carbon Monoxide UART2 Cell',
      voltage: '5V Regulated Rail',
      role: 'Electrochemical fuel cell (0–500 ppm, T90 <= 60 s). Crossed UART2 @ 9600 baud: ZE07 TX -> ESP32 GPIO 16 (RX), ZE07 RX <- ESP32 GPIO 17 (TX).',
      x: 340,
      y: 40,
      width: 250,
      height: 105,
      pins: [
        { pin: 'TX', label: 'Serial TX -> ESP32 GPIO 16 (RX)', targetComponent: 'esp32', targetPin: 'GPIO 16 (UART2 RX)', voltage: '3.3V UART @ 9600', net: 'uart' },
        { pin: 'RX', label: 'Serial RX <- ESP32 GPIO 17 (TX)', targetComponent: 'esp32', targetPin: 'GPIO 17 (UART2 TX)', voltage: '3.3V UART @ 9600', net: 'uart' },
        { pin: 'VIN / GND', label: '5V & Common GND', targetComponent: 'power-rail', targetPin: '5V / Common GND', voltage: '5V / 0V', net: 'power' }
      ]
    },
    {
      id: 'mq-135',
      name: 'MQ-135 VOC Sensor',
      type: 'SnO2 Broad-Response Probe',
      voltage: '5V Heater & Circuit',
      role: 'VOC analog indicator wired to Arduino Nano A0 (32-sample ADC averaging across 22 kΩ RL in f3.0rev4.0).',
      x: 40,
      y: 50,
      width: 220,
      height: 105,
      pins: [
        { pin: 'AO', label: 'Analog Output', targetComponent: 'arduino-nano', targetPin: 'A0', voltage: '0–5V Analog', net: 'analog' },
        { pin: 'VCC / GND', label: '5V & Common GND', targetComponent: 'power-rail', targetPin: '5V / GND BUS', voltage: '+5V / 0V', net: 'power' }
      ]
    },
    {
      id: 'mq-6',
      name: 'MQ-6 LPG & Propane Sensor',
      type: 'Combustible Gas Probe',
      voltage: '5V Heater & Circuit',
      role: 'LPG analog sensor wired to Arduino Nano A1 (32-sample ADC averaging across 22 kΩ RL in f3.0rev4.0).',
      x: 40,
      y: 490,
      width: 220,
      height: 105,
      pins: [
        { pin: 'AO', label: 'Analog Output', targetComponent: 'arduino-nano', targetPin: 'A1', voltage: '0–5V Analog', net: 'analog' },
        { pin: 'VCC / GND', label: '5V & Common GND', targetComponent: 'power-rail', targetPin: '5V / GND BUS', voltage: '+5V / 0V', net: 'power' }
      ]
    },
    {
      id: 'dht22',
      name: 'DHT22 (AM2302) Climate Probe',
      type: 'Temperature & Humidity (f3.0rev4.0)',
      voltage: '5V Rail',
      role: 'Upgraded from DHT11 in f3.0rev4.0: ambient temperature (-40 to +80 °C ±0.5 °C) & relative humidity (0–100% ±2%) wired to Arduino Nano D2.',
      x: 40,
      y: 610,
      width: 220,
      height: 105,
      pins: [
        { pin: 'DATA', label: 'Temp & Humidity Signal', targetComponent: 'arduino-nano', targetPin: 'D2', voltage: '5V Digital', net: 'digital', note: 'Upgraded from DHT11 in f3.0rev4.0' },
        { pin: 'VCC / GND', label: '5V & Common GND', targetComponent: 'power-rail', targetPin: '5V / GND BUS', voltage: '+5V / 0V', net: 'power' }
      ]
    },
    {
      id: 'st7789',
      name: '1.3" ST7789 7-Pin TFT (240x240)',
      type: 'GMT130-v1.0 HD 65K Color SPI (f3.0rev4.0)',
      voltage: '3.3V BLK & Supply',
      role: 'Replaces SSD1306 OLED in f3.0rev4.0. Connected via SCK (18), MOSI (19), DC (14), RST (21), CS = Not Connected (-1), BLK = 3.3V.',
      x: 650,
      y: 40,
      width: 215,
      height: 145,
      pins: [
        { pin: 'SCK / MOSI', label: 'SPI Clock & Data', targetComponent: 'esp32', targetPin: 'GPIO 18 / 19', voltage: '3.3V SPI', net: 'spi' },
        { pin: 'DC / RES', label: 'Command & Reset', targetComponent: 'esp32', targetPin: 'GPIO 14 / 21', voltage: '3.3V SPI Ctrl', net: 'spi' },
        { pin: 'CS', label: 'Chip Select', targetComponent: 'internal', targetPin: 'Not Connected (-1)', voltage: 'N/A', net: 'spi', note: 'Left unconnected (-1) in f3.0rev4.0 firmware' },
        { pin: 'BLK / VCC / GND', label: 'Backlight & Supply', targetComponent: 'power-rail', targetPin: '3.3V / Supply / GND', voltage: '3.3V / 0V', net: 'power' }
      ]
    },
    {
      id: 'buzzer',
      name: '5V Active Piezo Buzzer',
      type: 'Acoustic Alarm (GPIO 13)',
      voltage: '5V via Driver (GPIO 13)',
      role: 'Audible emergency alarm driven by ESP32 Main Controller GPIO 13.',
      x: 650,
      y: 525,
      width: 215,
      height: 110,
      pins: [
        { pin: 'Signal (+)', label: 'Alarm Control', targetComponent: 'esp32', targetPin: 'GPIO 13', voltage: '3.3V Gate -> 5V', net: 'digital' },
        { pin: 'GND (-)', label: 'Common Ground', targetComponent: 'power-rail', targetPin: 'Common GND', voltage: '0V', net: 'power' }
      ]
    }
  ];

  const selectedComp = components.find(c => c.id === selectedCompId) || components[0];

  const getNetBadge = (net: WireNet) => {
    switch (net) {
      case 'power': return 'text-rose-700';
      case 'uart': return 'text-amber-700';
      case 'spi': return 'text-indigo-700';
      case 'analog': return 'text-emerald-700';
      case 'digital': return 'text-sky-700';
      default: return 'text-slate-700';
    }
  };

  const handleZoom = (delta: number) => {
    setZoomLevel(prev => Math.min(Math.max(0.7, prev + delta), 1.6));
  };

  return (
    <div className={`space-y-5 ${isFullscreen ? 'fixed inset-0 z-50 bg-[#090d16] text-white p-6 overflow-y-auto' : ''}`}>
      {/* Header & Controls Bar */}
      <div
        className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b ${
          isFullscreen ? 'border-slate-800' : 'border-slate-200'
        }`}
      >
        <div>
          <div
            className={`text-xs font-sans font-semibold ${
              isFullscreen ? 'text-emerald-400' : 'text-emerald-700'
            }`}
          >
            SafeBreath V3 Wiring Schematic · Firmware f3.0rev4.0
          </div>
          <h3
            className={`text-xl sm:text-2xl font-bold mt-1 ${
              isFullscreen ? 'text-white' : 'text-slate-950'
            }`}
          >
            f3.0rev4.0 Circuit Diagram &amp; Crossed UART Pinout
          </h3>
          <p className={`text-xs sm:text-sm ${isFullscreen ? 'text-slate-400' : 'text-slate-600'}`}>
            Verified against f3.0rev4.0 firmware: nano_node (A0, A1, D2, floating A2–A5), dev_master (18/19/14/21, 25–33, 13, UART0/1/2), and cam_gateway (1-bit SD 14/15/2, GPIO 4 flash OFF).
          </p>
        </div>

        {/* Toolbar */}
        <div className="flex flex-wrap items-center gap-2">
          <a
            href="/assets/aistudio/Firmware_pinout_diagram_-_Claude_8db8a4d2.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className={`p-2 px-3 rounded-lg border text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
              isFullscreen
                ? 'border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-200'
                : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
            }`}
            title="Open official f3.0rev4.0 wiring diagram PDF"
          >
            <FileText className="w-3.5 h-3.5 text-emerald-700" />
            <span>Wiring PDF</span>
          </a>
          <div
            className={`flex items-center rounded-lg p-1 border text-xs ${
              isFullscreen
                ? 'bg-slate-900 border-slate-800 text-slate-200'
                : 'bg-slate-100 border-slate-200 text-slate-700'
            }`}
          >
            <button
              type="button"
              onClick={() => handleZoom(-0.15)}
              className={`p-1.5 rounded transition-colors cursor-pointer ${
                isFullscreen ? 'hover:bg-slate-800' : 'hover:bg-white'
              }`}
              title="Zoom out"
              aria-label="Zoom out schematic"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="px-2 font-mono text-[11px] font-semibold tabular-nums">{Math.round(zoomLevel * 100)}%</span>
            <button
              type="button"
              onClick={() => handleZoom(0.15)}
              className={`p-1.5 rounded transition-colors cursor-pointer ${
                isFullscreen ? 'hover:bg-slate-800' : 'hover:bg-white'
              }`}
              title="Zoom in"
              aria-label="Zoom in schematic"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setZoomLevel(1)}
              className={`p-1.5 rounded transition-colors border-l ml-1 cursor-pointer ${
                isFullscreen
                  ? 'border-slate-800 hover:bg-slate-800'
                  : 'border-slate-200 hover:bg-white'
              }`}
              title="Reset Zoom"
              aria-label="Reset schematic zoom"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setIsFullscreen(!isFullscreen)}
            className={`p-2 rounded-lg border text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
              isFullscreen
                ? 'border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-200'
                : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
            }`}
            title={isFullscreen ? 'Exit Fullscreen (Esc)' : 'View Fullscreen Schematic'}
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            <span className="hidden sm:inline">{isFullscreen ? 'Exit' : 'Full Canvas'}</span>
          </button>
        </div>
      </div>

      {/* Layer Filter Tabs */}
      <div
        className={`flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl border ${
          isFullscreen
            ? 'bg-slate-900/90 border-slate-800'
            : 'bg-slate-100 border-slate-200'
        }`}
      >
        <span
          className={`text-[11px] font-sans px-2 font-semibold ${
            isFullscreen ? 'text-slate-400' : 'text-slate-500'
          }`}
        >
          Trace Net:
        </span>
        {[
          { id: 'all', label: 'All Interconnects', color: 'bg-slate-900 text-white' },
          { id: 'power', label: '5V / 3.3V & Common GND', color: 'bg-red-600 text-white' },
          { id: 'analog', label: 'Analog ADC (A0, A1 · 32x Avg)', color: 'bg-emerald-600 text-white' },
          { id: 'uart', label: 'Crossed UART0 / UART1 / UART2', color: 'bg-amber-600 text-white' },
          { id: 'spi', label: 'SPI (ST7789) & 1-Bit SD_MMC', color: 'bg-purple-700 text-white' },
          { id: 'digital', label: 'Digital (DHT22 D2, 5x TTP223, Buzzer 13)', color: 'bg-blue-600 text-white' }
        ].map((net) => (
          <button
            type="button"
            key={net.id}
            onClick={() => setActiveNet(net.id as WireNet)}
            className={`px-3 py-1 text-xs font-medium rounded-lg transition-all cursor-pointer whitespace-nowrap ${
              activeNet === net.id
                ? `${net.color} shadow-sm font-semibold`
                : isFullscreen
                ? 'text-slate-300 hover:text-white hover:bg-slate-800'
                : 'text-slate-600 hover:text-slate-900 hover:bg-white'
            }`}
          >
            {net.label}
          </button>
        ))}
      </div>

      {/* Main Schematic CAD Surface & Pin Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

        {/* Left: Vector CAD Circuit Schematic Canvas (8 Cols) */}
        <div className="lg:col-span-8 bg-[#0b0e14] rounded-xl border border-slate-800 p-4 sm:p-6 relative overflow-hidden">

          {/* Schematic Title Block */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-400 pb-3 mb-3 border-b border-slate-800 font-mono">
            <div className="flex items-center gap-2">
              <span className="text-emerald-400 font-bold tracking-wider">DWG · SAFEBREATH-V3-f3.0rev4.0-SCHEMATIC</span>
            </div>
            <div className="text-[11px] text-slate-400 flex items-center gap-2">
              <span className="lg:hidden text-emerald-400">
                Swipe / Drag Schematic
              </span>
              <span className="hidden lg:inline text-slate-500">
                Click any IC block to inspect pinout
              </span>
            </div>
          </div>

          {/* Scalable SVG Schematic Layout */}
          <div className="overflow-x-auto pb-2">
            <div
              className="relative"
              style={{
                width: `${Math.round(900 * zoomLevel)}px`,
                height: `${Math.round(740 * zoomLevel)}px`,
              }}
            >
              <div
                className="w-[900px] h-[740px] relative transition-transform origin-top-left"
                style={{ transform: `scale(${zoomLevel})`, transformOrigin: 'top left' }}
              >
              <svg className="w-full h-full absolute inset-0 pointer-events-none" viewBox="0 0 900 740">
                <defs>
                  <pattern id="cad-grid" width="20" height="20" patternUnits="userSpaceOnUse">
                    <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#161c28" strokeWidth="0.6" />
                  </pattern>
                </defs>

                <rect width="100%" height="100%" fill="url(#cad-grid)" />
                {/* CAD Engineering Frame Border & Zone Markers */}
                <rect x="6" y="6" width="888" height="728" fill="none" stroke="#1e293b" strokeWidth="1" />
                {['A', 'B', 'C', 'D', 'E'].map((col, idx) => (
                  <text key={col} x={95 + idx * 178} y="15" textAnchor="middle" fill="#475569" fontSize="8" fontFamily="IBM Plex Mono, monospace">
                    {col}
                  </text>
                ))}
                {['1', '2', '3', '4'].map((row, idx) => (
                  <text key={row} x="13" y={95 + idx * 180} textAnchor="middle" fill="#475569" fontSize="8" fontFamily="IBM Plex Mono, monospace">
                    {row}
                  </text>
                ))}

                {/* 1. MQ-135 AO to Arduino Nano A0 */}
                {(activeNet === 'all' || activeNet === 'analog') && (
                  <g className="transition-opacity">
                    <path d="M 150 155 L 150 190" fill="none" stroke="#064e3b" strokeWidth="2.5" />
                    <path d="M 150 155 L 150 190" fill="none" stroke="#10b981" strokeWidth="2.5" className="sb-flow-dash" />
                    <circle cx="150" cy="172" r="3" fill="#10b981" />
                    <text x="156" y="176" fill="#10b981" fontSize="10" fontFamily="IBM Plex Mono, monospace">AO → Nano A0 (32x)</text>
                  </g>
                )}

                {/* 2. MQ-6 AO to Arduino Nano A1 */}
                {(activeNet === 'all' || activeNet === 'analog') && (
                  <g className="transition-opacity">
                    <path d="M 150 490 L 150 460" fill="none" stroke="#064e3b" strokeWidth="2.5" />
                    <path d="M 150 490 L 150 460" fill="none" stroke="#10b981" strokeWidth="2.5" className="sb-flow-dash" />
                    <circle cx="150" cy="475" r="3" fill="#10b981" />
                    <text x="156" y="479" fill="#10b981" fontSize="10" fontFamily="IBM Plex Mono, monospace">AO → Nano A1 (32x)</text>
                  </g>
                )}

                {/* 3. DHT22 Data to Arduino Nano D2 */}
                {(activeNet === 'all' || activeNet === 'digital') && (
                  <g className="transition-opacity">
                    <path d="M 80 610 L 80 460" fill="none" stroke="#1e3a8a" strokeWidth="2" />
                    <path d="M 80 610 L 80 460" fill="none" stroke="#3b82f6" strokeWidth="2" className="sb-flow-dash" />
                    <circle cx="80" cy="535" r="3" fill="#3b82f6" />
                    <text x="86" y="540" fill="#3b82f6" fontSize="10" fontFamily="IBM Plex Mono, monospace">DHT22 DATA → D2</text>
                  </g>
                )}

                {/* 4. ZE07-CO UART2 Crossed to ESP32 Main Controller (GPIO 16 RX / GPIO 17 TX @ 9600) */}
                {(activeNet === 'all' || activeNet === 'uart') && (
                  <g className="transition-opacity">
                    <path d="M 420 145 L 420 170" fill="none" stroke="#78350f" strokeWidth="2.5" />
                    <path d="M 420 145 L 420 170" fill="none" stroke="#f59e0b" strokeWidth="2.5" className="sb-flow-dash" />
                    <text x="352" y="160" fill="#f59e0b" fontSize="10" fontFamily="IBM Plex Mono, monospace">TX → GPIO 16(RX)</text>
                    <path d="M 500 145 L 500 170" fill="none" stroke="#78350f" strokeWidth="2" />
                    <path d="M 500 170 L 500 145" fill="none" stroke="#f59e0b" strokeWidth="2" className="sb-flow-dash-slow" />
                    <text x="506" y="160" fill="#f59e0b" fontSize="10" fontFamily="IBM Plex Mono, monospace">RX ← GPIO 17(TX)</text>
                  </g>
                )}

                {/* 5. Nano UART0 (D1 TX / D0 RX) Crossed to ESP32 GPIO 3 (RX) / GPIO 1 (TX) @ 115200 */}
                {(activeNet === 'all' || activeNet === 'uart') && (
                  <g className="transition-opacity">
                    <path d="M 260 280 L 340 280" fill="none" stroke="#78350f" strokeWidth="2.5" />
                    <path d="M 260 280 L 340 280" fill="none" stroke="#f59e0b" strokeWidth="2.5" className="sb-flow-dash" />
                    <rect x="278" y="269" width="44" height="20" rx="4" fill="#1e293b" stroke="#f59e0b" strokeWidth="1.5" />
                    <text x="300" y="282" textAnchor="middle" fill="#fbbf24" fontSize="8" fontFamily="IBM Plex Mono, monospace" fontWeight="bold">1k/2k DIV</text>
                    <text x="262" y="262" fill="#f59e0b" fontSize="9" fontFamily="IBM Plex Mono, monospace">TX(D1) → GPIO 3(RX)</text>

                    <path d="M 340 320 L 260 320" fill="none" stroke="#78350f" strokeWidth="2" />
                    <path d="M 340 320 L 260 320" fill="none" stroke="#f59e0b" strokeWidth="2" className="sb-flow-dash-slow" />
                    <circle cx="300" cy="320" r="3" fill="#f59e0b" />
                    <text x="262" y="335" fill="#f59e0b" fontSize="9" fontFamily="IBM Plex Mono, monospace">RX(D0) ← GPIO 1(TX)</text>
                  </g>
                )}

                {/* 6. ESP32 SPI Display Bus -> 1.3" ST7789 (SCK 18, MOSI 19, DC 14, RST 21, CS -1) */}
                {(activeNet === 'all' || activeNet === 'spi') && (
                  <g className="transition-opacity">
                    <path d="M 590 205 L 618 205 L 618 90 L 650 90" fill="none" stroke="#581c87" strokeWidth="2.5" />
                    <path d="M 590 205 L 618 205 L 618 90 L 650 90" fill="none" stroke="#a855f7" strokeWidth="2.5" className="sb-flow-dash" />
                    <text x="594" y="140" fill="#c084fc" fontSize="9" fontFamily="IBM Plex Mono, monospace">SPI: 18/19 (SCK/MOSI)</text>
                    <path d="M 590 222 L 632 222 L 632 115 L 650 115" fill="none" stroke="#a855f7" strokeWidth="2" strokeDasharray="3 2" />
                    <text x="594" y="156" fill="#c084fc" fontSize="9" fontFamily="IBM Plex Mono, monospace">DC14 RST21 CS(-1)</text>
                  </g>
                )}

                {/* 7. 5x TTP223 Touch Buttons -> ESP32 GPIO 25, 26, 27, 32, 33 */}
                {(activeNet === 'all' || activeNet === 'digital') && (
                  <g className="transition-opacity">
                    <path d="M 650 430 L 590 430" fill="none" stroke="#0c4a6e" strokeWidth="2.5" />
                    <path d="M 650 430 L 590 430" fill="none" stroke="#38bdf8" strokeWidth="2.5" className="sb-flow-dash-slow" />
                    <circle cx="620" cy="430" r="3" fill="#38bdf8" />
                    <text x="592" y="420" fill="#38bdf8" fontSize="8.5" fontFamily="IBM Plex Mono, monospace">5x Touch: 25,26,27,32,33</text>
                  </g>
                )}

                {/* 8. ESP32 Buzzer Signal (GPIO 13 -> Buzzer) */}
                {(activeNet === 'all' || activeNet === 'digital') && (
                  <g className="transition-opacity">
                    <path d="M 590 475 L 620 475 L 620 570 L 650 570" fill="none" stroke="#7f1d1d" strokeWidth="2.5" />
                    <path d="M 590 475 L 620 475 L 620 570 L 650 570" fill="none" stroke="#ef4444" strokeWidth="2.5" className="sb-flow-dash" />
                    <rect x="594" y="512" width="52" height="18" rx="4" fill="#1e293b" stroke="#ef4444" strokeWidth="1.5" />
                    <text x="620" y="524" textAnchor="middle" fill="#fca5a5" fontSize="8" fontFamily="IBM Plex Mono, monospace" fontWeight="bold">DRIVER</text>
                    <text x="592" y="468" fill="#ef4444" fontSize="9" fontFamily="IBM Plex Mono, monospace">GPIO 13 → Siren</text>
                  </g>
                )}

                {/* 9. ESP32 UART1 (22 TX / 23 RX) Crossed to ESP32-CAM (3 RX / 1 TX) @ 115200 */}
                {(activeNet === 'all' || activeNet === 'uart') && (
                  <g className="transition-opacity">
                    <path d="M 590 278 L 650 278" fill="none" stroke="#78350f" strokeWidth="2.5" />
                    <path d="M 590 278 L 650 278" fill="none" stroke="#f59e0b" strokeWidth="2.5" className="sb-flow-dash" />
                    <text x="592" y="270" fill="#f59e0b" fontSize="8.5" fontFamily="IBM Plex Mono, monospace">22(TX)→3(RX)</text>
                    <path d="M 650 308 L 590 308" fill="none" stroke="#78350f" strokeWidth="2" />
                    <path d="M 650 308 L 590 308" fill="none" stroke="#f59e0b" strokeWidth="2" className="sb-flow-dash-slow" />
                    <text x="592" y="322" fill="#f59e0b" fontSize="8.5" fontFamily="IBM Plex Mono, monospace">23(RX)←1(TX)</text>
                  </g>
                )}

                {/* Power Rails (Top and Bottom Bus) */}
                {(activeNet === 'all' || activeNet === 'power') && (
                  <g className="transition-opacity">
                    <line x1="20" y1="20" x2="880" y2="20" stroke="#ef4444" strokeWidth="3" />
                    <text x="30" y="16" fill="#ef4444" fontSize="11" fontFamily="IBM Plex Mono, monospace" fontWeight="bold">+5.0V SENSOR RAIL / +3.3V LOGIC &amp; BLK</text>

                    <line x1="20" y1="720" x2="880" y2="720" stroke="#475569" strokeWidth="3" strokeDasharray="6 3" />
                    <text x="30" y="714" fill="#94a3b8" fontSize="11" fontFamily="IBM Plex Mono, monospace" fontWeight="bold">COMMON GROUND PLANE (SHARED BY NANO, ESP32 MAIN &amp; ESP32-CAM)</text>
                  </g>
                )}
              </svg>

              {/* Interactive Component Blocks (HTML clickable layers) */}
              {components.map((comp) => {
                const isSelected = comp.id === selectedCompId;
                return (
                  <button
                    type="button"
                    key={comp.id}
                    onClick={() => setSelectedCompId(comp.id)}
                    style={{
                      left: `${comp.x}px`,
                      top: `${comp.y}px`,
                      width: `${comp.width}px`,
                      height: `${comp.height}px`
                    }}
                    className={`absolute p-3 rounded-xl border text-left flex flex-col justify-between transition-all group backdrop-blur-md cursor-pointer ${
                      isSelected
                        ? 'bg-slate-900/95 border-emerald-400 ring-2 ring-emerald-400/40 shadow-lg shadow-emerald-950/50'
                        : 'bg-slate-950/85 border-slate-700/80 hover:border-slate-500 hover:bg-slate-900/80'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-mono text-[10px] font-bold text-emerald-400 tracking-wide">
                          {comp.id.toUpperCase()}
                        </span>
                        <span className="text-[10px] font-mono text-slate-300">
                          {comp.voltage}
                        </span>
                      </div>
                      <div className="text-white font-bold text-xs group-hover:text-emerald-300 transition-colors">
                        {comp.name}
                      </div>
                      <div className="text-[10px] text-slate-400 line-clamp-2 mt-0.5">
                        {comp.type}
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-[10px] font-mono text-slate-400">
                      <span>{comp.pins.length} Connections</span>
                      <span className="text-emerald-400 group-hover:underline">Inspect →</span>
                    </div>
                  </button>
                );
              })}
              </div>
            </div>
          </div>

          {/* Schematic Legend */}
          <div className="pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400 font-mono">
            <div className="flex items-center gap-4 flex-wrap">
              <span className="flex items-center gap-1.5"><span className="w-3.5 h-0.5 bg-red-500 rounded-full" /> +5V / +3.3V DC</span>
              <span className="flex items-center gap-1.5"><span className="w-3.5 h-0.5 bg-amber-500 rounded-full" /> Crossed UART (0/1/2)</span>
              <span className="flex items-center gap-1.5"><span className="w-3.5 h-0.5 bg-emerald-500 rounded-full" /> Analog ADC (32x)</span>
              <span className="flex items-center gap-1.5"><span className="w-3.5 h-0.5 bg-purple-500 rounded-full" /> SPI (ST7789) / 1-Bit SD</span>
              <span className="flex items-center gap-1.5"><span className="w-3.5 h-0.5 bg-sky-400 rounded-full" /> Digital (5x TTP223 / DHT22)</span>
            </div>
            <div className="text-[11px] text-emerald-400 font-semibold">
              Firmware f3.0rev4.0
            </div>
          </div>
        </div>

        {/* Right: Component Pinout & Electrical Characteristics Inspector (4 Cols) */}
        <div className="lg:col-span-4 bg-white rounded-xl border border-slate-200 p-6 space-y-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={selectedComp.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-4"
            >
              <div className="pb-3 border-b border-slate-100">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-sans text-emerald-700 font-semibold">f3.0rev4.0 Component Pinout</span>
                  <span className="text-xs font-mono text-slate-600 font-semibold">
                    {selectedComp.voltage}
                  </span>
                </div>
                <h4 className="text-lg font-bold text-slate-900">{selectedComp.name}</h4>
                <div className="text-xs text-slate-500 font-medium">{selectedComp.type}</div>
              </div>

              <div className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                {selectedComp.role}
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Pin Connections Table */}
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
              <span>Pin / Terminal</span>
              <span>Net &amp; Target</span>
            </div>

            <div className="space-y-2 max-h-[360px] overflow-y-auto pr-1">
              {selectedComp.pins.map((pin, idx) => (
                <div
                  key={idx}
                  className="p-2.5 rounded-lg border border-slate-200 bg-white hover:border-slate-300 transition-colors text-xs space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-slate-900">{pin.pin}</span>
                    <span className={`text-[10px] font-mono font-semibold uppercase ${getNetBadge(pin.net)}`}>
                      {pin.net}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span>{pin.label}</span>
                    <span className="font-mono text-slate-700">{pin.voltage}</span>
                  </div>
                  {pin.targetComponent && pin.targetComponent !== 'power-rail' && pin.targetComponent !== 'internal' && (() => {
                    const targetExists = components.some((c) => c.id === pin.targetComponent);
                    return (
                      <div className="text-[10px] font-mono text-slate-500 pt-0.5">
                        →{' '}
                        {targetExists ? (
                          <button
                            type="button"
                            onClick={() => setSelectedCompId(pin.targetComponent)}
                            className="font-bold text-emerald-700 hover:underline cursor-pointer"
                            title={`Inspect ${pin.targetComponent}`}
                          >
                            {pin.targetComponent}
                          </button>
                        ) : (
                          <strong className="text-slate-800">{pin.targetComponent}</strong>
                        )}{' '}
                        ({pin.targetPin})
                      </div>
                    );
                  })()}
                  {pin.note && (
                    <div className="text-[10px] text-slate-600 bg-slate-50 px-2 py-1 rounded border border-slate-200/80">
                      {pin.note}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Engineering Note on USB-UART, 5V->3.3V Level Shift & 1-Bit SD */}
          <div className="p-3.5 rounded-xl bg-amber-50/80 border border-amber-200 text-xs space-y-1.5">
            <div className="flex items-center gap-1.5 font-bold text-amber-950">
              <Zap className="w-3.5 h-3.5 text-amber-700 shrink-0" />
              <span>Pre-Wiring Checklist (f3.0rev4.0)</span>
            </div>
            <ul className="text-amber-900 text-[11px] leading-relaxed space-y-1 list-disc pl-4">
              <li>Use a divider or level shifter on Nano <code className="font-mono font-semibold">D1 (5V) → dev_master GPIO 3 (3.3V)</code>.</li>
              <li>Both inter-board links use <code className="font-mono font-semibold">GPIO 1/3</code> USB-UART pins — unplug them to flash or open a serial monitor.</li>
              <li>Leave Nano <code className="font-mono font-semibold">A2–A5</code> floating (read for RNG); <code className="font-mono font-semibold">cam_gateway</code> 1-bit SD keeps <code className="font-mono font-semibold">GPIO 4</code> free (forced OFF).</li>
            </ul>
          </div>
        </div>

      </div>
    </div>
  );
};
