import React, { useState } from 'react';
import { FileText, Loader2 } from 'lucide-react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { useTheme } from '../contexts/ThemeContext';

function PDFExport({ elementId, filename = 'dashboard-raporu' }) {
  const [isExporting, setIsExporting] = useState(false);
  const { theme } = useTheme();

  const exportToPDF = async () => {
    const element = document.getElementById(elementId);
    if (!element) {
      alert('Export edilecek içerik bulunamadı!');
      return;
    }

    setIsExporting(true);

    try {
      // Scroll pozisyonunu kaydet
      const originalScrollY = window.scrollY;
      const originalScrollX = window.scrollX;
      
      // Element'i en üste getir
      window.scrollTo(0, 0);
      element.scrollIntoView({ behavior: 'instant', block: 'start' });
      
      // Tüm açılır/kapanır bölümleri aç
      const collapsibleButtons = element.querySelectorAll('button');
      collapsibleButtons.forEach(btn => {
        const chevronDown = btn.querySelector('svg[class*="ChevronDown"]');
        if (chevronDown) {
          btn.click();
        }
      });
      
      // Animasyonları durdur
      const animatedElements = element.querySelectorAll('[class*="animate"]');
      animatedElements.forEach(el => {
        el.classList.remove('animate-pulse', 'animate-spin', 'animate-bounce');
      });
      
      // Recharts grafiklerinin render olmasını bekle
      const rechartsContainers = element.querySelectorAll('.recharts-wrapper');
      if (rechartsContainers.length > 0) {
        let rechartsReady = false;
        let attempts = 0;
        while (!rechartsReady && attempts < 10) {
          await new Promise(resolve => setTimeout(resolve, 500));
          const allReady = Array.from(rechartsContainers).every(container => {
            const svg = container.querySelector('svg');
            return svg && svg.getBoundingClientRect().width > 0;
          });
          if (allReady) {
            rechartsReady = true;
          }
          attempts++;
        }
      }
      
      // Sayfa tipine göre özel bekleme süreleri
      const isDashboard = elementId === 'dashboard-content';
      const isSolutions = elementId === 'adsa-solutions-content';
      
      // Leaflet haritasının render olmasını bekle
      const leafletContainers = element.querySelectorAll('.leaflet-container');
      if (leafletContainers.length > 0) {
        await new Promise(resolve => setTimeout(resolve, isDashboard ? 4000 : 3000));
      }
      
      // Recharts grafiklerinin render olmasını bekle (Dashboard için)
      const rechartsWrappers = element.querySelectorAll('.recharts-wrapper');
      if (rechartsWrappers.length > 0) {
        await new Promise(resolve => setTimeout(resolve, isDashboard ? 3000 : 2000));
      }
      
      // Gradient ve backdrop-blur efektleri için bekleme (Çözümler sayfası için)
      if (isSolutions) {
        const gradientElements = element.querySelectorAll('[class*="gradient-to"], [class*="backdrop-blur"]');
        if (gradientElements.length > 0) {
          await new Promise(resolve => setTimeout(resolve, 2000));
        }
      }
      
      // Tüm içeriğin render olması için genel bekleme
      await new Promise(resolve => setTimeout(resolve, isDashboard || isSolutions ? 2500 : 1500));
      
      // Element'in gerçek boyutlarını al
      const rect = element.getBoundingClientRect();
      
      console.log('Element boyutları:', {
        scrollWidth: element.scrollWidth,
        scrollHeight: element.scrollHeight,
        offsetWidth: element.offsetWidth,
        offsetHeight: element.offsetHeight,
        clientWidth: element.clientWidth,
        clientHeight: element.clientHeight,
        rectWidth: rect.width,
        rectHeight: rect.height,
        innerWidth: window.innerWidth,
        innerHeight: window.innerHeight
      });
      
      // Tüm scroll edilebilir içeriği hesapla
      let maxWidth = Math.max(
        element.scrollWidth || 0,
        element.offsetWidth || 0,
        rect.width || 0,
        element.clientWidth || 0,
        window.innerWidth - 32
      );
      let maxHeight = Math.max(
        element.scrollHeight || 0,
        element.offsetHeight || 0,
        rect.height || 0,
        element.clientHeight || 0
      );
      
      // Minimum boyutları garanti et
      if (maxWidth < 100) maxWidth = window.innerWidth - 32;
      if (maxHeight < 100) {
        // Element'in gerçek scrollHeight'unu hesapla
        const tempHeight = Math.max(
          element.scrollHeight || 0,
          element.offsetHeight || 0,
          element.clientHeight || 0,
          window.innerHeight
        );
        maxHeight = tempHeight > 0 ? tempHeight : window.innerHeight;
      }
      
      // Element'in gerçek scrollWidth'unu hesapla
      const actualScrollWidth = Math.max(
        element.scrollWidth || 0,
        element.offsetWidth || 0,
        element.clientWidth || 0,
        maxWidth
      );
      if (actualScrollWidth > maxWidth) {
        maxWidth = actualScrollWidth;
      }
      
      // Element'in gerçek scrollHeight'unu hesapla
      const actualScrollHeight = Math.max(
        element.scrollHeight || 0,
        element.offsetHeight || 0,
        element.clientHeight || 0,
        maxHeight
      );
      if (actualScrollHeight > maxHeight) {
        maxHeight = actualScrollHeight;
      }

      // Tüm alt elementlerin boyutlarını kontrol et
      const allChildren = element.querySelectorAll('*');
      allChildren.forEach(child => {
        try {
          const childRect = child.getBoundingClientRect();
          const childScrollWidth = child.scrollWidth || child.offsetWidth || childRect.width;
          const childScrollHeight = child.scrollHeight || child.offsetHeight || childRect.height;
          
          if (childScrollWidth > maxWidth) maxWidth = childScrollWidth;
          if (childScrollHeight > maxHeight) maxHeight = childScrollHeight;
        } catch (e) {
          // Ignore errors
        }
      });
      
      // Element'in tüm içeriğinin toplam yüksekliğini hesapla
      let totalHeight = 0;
      const directChildren = Array.from(element.children);
      directChildren.forEach(child => {
        const childHeight = Math.max(
          child.scrollHeight || 0,
          child.offsetHeight || 0,
          child.getBoundingClientRect().height || 0
        );
        totalHeight += childHeight;
      });
      
      // Eğer toplam yükseklik daha büyükse, onu kullan
      if (totalHeight > maxHeight) {
        maxHeight = totalHeight + 100; // Padding için ekstra alan
      }
      
      console.log('Element boyut hesaplaması:', {
        maxWidth,
        maxHeight,
        scrollHeight: element.scrollHeight,
        scrollWidth: element.scrollWidth,
        totalChildrenHeight: totalHeight
      });

      console.log('Canvas oluşturuluyor...', {
        maxWidth,
        maxHeight,
        scrollWidth: element.scrollWidth,
        scrollHeight: element.scrollHeight,
        theme
      });

      // Her zaman beyaz arka plan kullan (PDF için)
      const backgroundColor = '#ffffff';

      // Canvas oluştur - Dashboard ve Çözümler için optimize edilmiş
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        logging: false,
        backgroundColor: backgroundColor,
        width: maxWidth,
        height: maxHeight,
        windowWidth: maxWidth,
        windowHeight: maxHeight,
        x: 0,
        y: 0,
        scrollX: 0,
        scrollY: 0,
        removeContainer: false,
        foreignObjectRendering: false,
        imageTimeout: 30000,
        proxy: undefined,
        ignoreElements: (element) => {
          // PDF export butonunu ve floating widget'ları ignore et
          return element.id === 'pdf-export-button' || 
                 element.classList.contains('fixed') ||
                 element.closest('.fixed') !== null;
        },
        onclone: (clonedDoc, element) => {
          console.log('onclone başladı');
          
          // Sayfa tipine göre özel işlemler
          const isDashboard = elementId === 'dashboard-content';
          const isSolutions = elementId === 'adsa-solutions-content';
          
          // Clone'da dark class'ı kaldır
          clonedDoc.documentElement.classList.remove('dark');
          clonedDoc.body.classList.remove('dark');
          
          // Tüm dark class'larını kaldır
          const allDarkElements = clonedDoc.querySelectorAll('.dark');
          allDarkElements.forEach(el => el.classList.remove('dark'));
          
          // Cloned element'i bul
          const clonedElement = clonedDoc.getElementById(elementId);
          if (!clonedElement) {
            console.error('Cloned element bulunamadı!');
            return;
          }
          
          console.log('Cloned element bulundu, düzenleniyor...', {
            elementId,
            isDashboard,
            isSolutions
          });
          
          // Tüm backdrop-blur ve gradient class'larını kaldır ve solid renklerle değiştir
          const blurElements = clonedElement.querySelectorAll('*');
          blurElements.forEach(el => {
            const classes = Array.from(el.classList);
            let hasGradient = false;
            let hasBlur = false;
            
            classes.forEach(cls => {
              if (cls.includes('backdrop-blur')) {
                el.classList.remove(cls);
                hasBlur = true;
              }
              if (cls.includes('gradient-to')) {
                el.classList.remove(cls);
                hasGradient = true;
              }
            });
            
            // Gradient varsa solid renk ver
            if (hasGradient) {
              const computedStyle = clonedDoc.defaultView.getComputedStyle(el);
              const bgColor = computedStyle.backgroundColor;
              if (!bgColor || bgColor === 'rgba(0, 0, 0, 0)' || bgColor === 'transparent') {
                // Gradient class'ından renk çıkar
                if (classes.some(c => c.includes('from-blue-600') || c.includes('from-blue-700'))) {
                  el.style.backgroundColor = '#2563eb';
                } else if (classes.some(c => c.includes('from-blue-500'))) {
                  el.style.backgroundColor = '#3b82f6';
                } else if (classes.some(c => c.includes('from-gray'))) {
                  el.style.backgroundColor = '#f3f4f6';
                } else {
                  el.style.backgroundColor = '#ffffff';
                }
              }
            }
            
            // Backdrop-blur varsa solid arka plan ver
            if (hasBlur) {
              const computedStyle = clonedDoc.defaultView.getComputedStyle(el);
              const bgColor = computedStyle.backgroundColor;
              if (!bgColor || bgColor === 'rgba(0, 0, 0, 0)' || bgColor === 'transparent') {
                el.style.backgroundColor = '#ffffff';
              }
            }
          });
          
          // Tüm elementleri görünür yap
          const allElements = clonedElement.querySelectorAll('*');
          allElements.forEach(el => {
            try {
              const style = el.style;
              const computedStyle = clonedDoc.defaultView.getComputedStyle(el);
              
              // Görünürlük sorunlarını düzelt
              if (computedStyle.display === 'none') {
                style.display = 'block';
              }
              if (computedStyle.visibility === 'hidden') {
                style.visibility = 'visible';
              }
              style.opacity = '1';
              
              // Dark mode class'larını kaldır
              el.classList.remove('dark');
              
              // Backdrop-blur class'larını kaldır
              const classList = Array.from(el.classList);
              classList.forEach(cls => {
                if (cls.includes('backdrop-blur')) {
                  el.classList.remove(cls);
                }
              });
              
              // Koyu arka planları açık yap
              const bgColor = computedStyle.backgroundColor;
              if (bgColor) {
                const rgbMatch = bgColor.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/);
                if (rgbMatch) {
                  const r = parseInt(rgbMatch[1]);
                  const g = parseInt(rgbMatch[2]);
                  const b = parseInt(rgbMatch[3]);
                  // Koyu renkleri tespit et (toplam < 200)
                  if (r + g + b < 200) {
                    style.backgroundColor = '#ffffff';
                  }
                }
              }
              
              // Koyu text renklerini düzelt
              const textColor = computedStyle.color;
              if (textColor) {
                const rgbMatch = textColor.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/);
                if (rgbMatch) {
                  const r = parseInt(rgbMatch[1]);
                  const g = parseInt(rgbMatch[2]);
                  const b = parseInt(rgbMatch[3]);
                  // Açık renkleri tespit et (toplam > 600)
                  if (r + g + b > 600) {
                    style.color = '#000000';
                  }
                }
              }
              
              // Backdrop blur'ları kaldır ve düz arka plan ver
              if (computedStyle.backdropFilter || computedStyle.webkitBackdropFilter || 
                  classList.some(cls => cls.includes('backdrop-blur'))) {
                style.backdropFilter = 'none';
                style.webkitBackdropFilter = 'none';
                // Backdrop blur varsa, arka planı düz renk yap
                const bgClass = classList.find(cls => cls.startsWith('bg-'));
                if (bgClass) {
                  // Eğer bg-white/80 gibi bir class varsa, düz beyaz yap
                  if (bgClass.includes('white')) {
                    style.backgroundColor = '#ffffff';
                  } else if (bgClass.includes('gray-800') || bgClass.includes('gray-900')) {
                    style.backgroundColor = '#1f2937';
                  } else if (bgClass.includes('gray')) {
                    style.backgroundColor = '#f3f4f6';
                  } else if (bgClass.includes('blue')) {
                    style.backgroundColor = '#3b82f6';
                  } else {
                    style.backgroundColor = '#ffffff';
                  }
                } else {
                  style.backgroundColor = '#ffffff';
                }
              }
              
              // Gradient arka planları düz renge çevir
              const bgImage = computedStyle.backgroundImage;
              const hasGradient = classList.some(cls => 
                cls.includes('gradient-to-r') || 
                cls.includes('gradient-to-br') || 
                cls.includes('gradient-to-l') ||
                cls.includes('gradient-to-t')
              );
              
              if ((bgImage && bgImage !== 'none' && bgImage.includes('gradient')) || hasGradient) {
                style.backgroundImage = 'none';
                // Gradient'in başlangıç rengini kullan
                const fromClass = classList.find(cls => cls.startsWith('from-'));
                if (fromClass) {
                  if (fromClass.includes('blue-600') || fromClass.includes('blue-700')) {
                    style.backgroundColor = '#2563eb'; // blue-600
                  } else if (fromClass.includes('blue-500')) {
                    style.backgroundColor = '#3b82f6'; // blue-500
                  } else if (fromClass.includes('gray-900') || fromClass.includes('gray-800')) {
                    style.backgroundColor = '#1f2937'; // gray-800
                  } else if (fromClass.includes('gray')) {
                    style.backgroundColor = '#f3f4f6'; // gray-100
                  } else if (fromClass.includes('green')) {
                    style.backgroundColor = '#10b981'; // green-500
                  } else if (fromClass.includes('red')) {
                    style.backgroundColor = '#ef4444'; // red-500
                  } else {
                    style.backgroundColor = '#ffffff';
                  }
                } else {
                  style.backgroundColor = '#ffffff';
                }
              }
              
              // Transform'ları kaldır (bazı animasyonlar için)
              if (computedStyle.transform && computedStyle.transform !== 'none') {
                style.transform = 'none';
              }
            } catch (e) {
              // Ignore errors for individual elements
            }
          });
          
          // Tüm açılır/kapanır bölümleri aç (collapsible sections)
          const collapsibleSections = clonedElement.querySelectorAll('[class*="max-h"], [class*="overflow-y-auto"], [class*="overflow-hidden"]');
          collapsibleSections.forEach(section => {
            section.style.maxHeight = 'none';
            section.style.overflow = 'visible';
            section.style.visibility = 'visible';
            section.style.opacity = '1';
            section.style.display = 'block';
          });
          
          // Tüm açılır/kapanır bölümleri aç (button click simülasyonu)
          const clonedButtons = clonedElement.querySelectorAll('button');
          clonedButtons.forEach(btn => {
            const svg = btn.querySelector('svg');
            if (svg) {
              const svgClass = svg.getAttribute('class') || '';
              const svgPath = svg.querySelector('path');
              const pathD = svgPath ? svgPath.getAttribute('d') : '';
              
              // ChevronDown veya kapalı durum tespiti
              if (svgClass.includes('ChevronDown') || pathD.includes('M6 9l6 6 6-6')) {
                // Kapalı bölüm, içeriği göster
                let parent = btn.parentElement;
                while (parent && parent !== clonedElement) {
                  const content = parent.querySelector('[class*="space-y"], [class*="max-h"]');
                  if (content) {
                    content.style.display = 'block';
                    content.style.maxHeight = 'none';
                    content.style.overflow = 'visible';
                    content.style.visibility = 'visible';
                    content.style.opacity = '1';
                    break;
                  }
                  parent = parent.parentElement;
                }
              }
            }
          });
          
          // Leaflet harita container'larını görünür yap
          const leafletContainers = clonedElement.querySelectorAll('.leaflet-container, .leaflet-pane, .leaflet-map-pane');
          leafletContainers.forEach(container => {
            container.style.visibility = 'visible';
            container.style.opacity = '1';
            container.style.display = 'block';
            container.style.position = 'relative';
            container.style.zIndex = '1';
          });
          
          // Leaflet tile'larını görünür yap
          const leafletTiles = clonedElement.querySelectorAll('.leaflet-tile-container img');
          leafletTiles.forEach(tile => {
            tile.style.visibility = 'visible';
            tile.style.opacity = '1';
            tile.style.display = 'block';
          });
          
          // Recharts grafiklerini görünür yap
          const rechartsContainers = clonedElement.querySelectorAll('.recharts-wrapper, .recharts-surface, .recharts-layer');
          rechartsContainers.forEach(container => {
            container.style.visibility = 'visible';
            container.style.opacity = '1';
            container.style.display = 'block';
          });
          
          // SVG'leri görünür yap
          const svgs = clonedElement.querySelectorAll('svg');
          svgs.forEach(svg => {
            svg.style.visibility = 'visible';
            svg.style.opacity = '1';
            svg.style.display = 'block';
            svg.style.width = svg.getAttribute('width') || svg.style.width || '24px';
            svg.style.height = svg.getAttribute('height') || svg.style.height || '24px';
            // SVG içindeki path'leri de görünür yap
            const paths = svg.querySelectorAll('path, circle, rect, line, polyline, polygon');
            paths.forEach(path => {
              path.style.fill = path.getAttribute('fill') || path.style.fill || 'currentColor';
              path.style.stroke = path.getAttribute('stroke') || path.style.stroke || 'currentColor';
            });
          });
          
          // Element'in kendisini de düzelt
          clonedElement.style.position = 'static';
          clonedElement.style.transform = 'none';
          clonedElement.style.overflow = 'visible';
          clonedElement.style.width = '100%';
          clonedElement.style.maxWidth = maxWidth + 'px';
          clonedElement.style.height = 'auto';
          clonedElement.style.minHeight = maxHeight + 'px';
          clonedElement.style.maxHeight = 'none';
          clonedElement.style.backgroundColor = backgroundColor;
          clonedElement.style.padding = '24px';
          clonedElement.style.display = 'block';
          clonedElement.style.visibility = 'visible';
          clonedElement.style.opacity = '1';
          
          // Container class'ını kontrol et ve düzelt
          if (clonedElement.classList.contains('container')) {
            clonedElement.style.maxWidth = maxWidth + 'px';
            clonedElement.style.margin = '0 auto';
          }
          
          // Dashboard için özel işlemler
          if (isDashboard) {
            // Tüm grid ve flex container'ları düzelt
            const gridContainers = clonedElement.querySelectorAll('[class*="grid"], [class*="flex"]');
            gridContainers.forEach(container => {
              container.style.display = container.classList.contains('grid') ? 'grid' : 'flex';
              container.style.visibility = 'visible';
              container.style.opacity = '1';
            });
            
            // Tüm card'ları görünür yap
            const cards = clonedElement.querySelectorAll('[class*="bg-white"], [class*="rounded"]');
            cards.forEach(card => {
              card.style.visibility = 'visible';
              card.style.opacity = '1';
              card.style.display = 'block';
            });
          }
          
          // ADSASolutions için özel işlemler
          if (isSolutions) {
            // Tüm gradient container'ları düzelt
            const gradientContainers = clonedElement.querySelectorAll('[class*="gradient-to"]');
            gradientContainers.forEach(container => {
              const classes = Array.from(container.classList);
              if (classes.some(c => c.includes('from-blue-600') || c.includes('from-blue-700'))) {
                container.style.backgroundColor = '#2563eb';
              } else if (classes.some(c => c.includes('from-blue-500'))) {
                container.style.backgroundColor = '#3b82f6';
              } else {
                container.style.backgroundColor = '#ffffff';
              }
              container.style.visibility = 'visible';
              container.style.opacity = '1';
            });
          }
          
          console.log('Cloned element düzenlendi:', {
            width: clonedElement.style.width,
            maxWidth: clonedElement.style.maxWidth,
            height: clonedElement.style.height,
            display: clonedElement.style.display,
            visibility: clonedElement.style.visibility,
            scrollHeight: clonedElement.scrollHeight,
            scrollWidth: clonedElement.scrollWidth,
            isDashboard,
            isSolutions
          });
          
          // Body'yi de düzelt
          clonedDoc.body.style.overflow = 'visible';
          clonedDoc.body.style.backgroundColor = backgroundColor;
          clonedDoc.body.style.width = 'auto';
          clonedDoc.body.style.height = 'auto';
          clonedDoc.body.style.margin = '0';
          clonedDoc.body.style.padding = '0';
          
          // HTML'nin de arka planını düzelt
          clonedDoc.documentElement.style.backgroundColor = backgroundColor;
          
          console.log('onclone tamamlandı');
        }
      });

      console.log('Canvas oluşturuldu:', {
        width: canvas.width,
        height: canvas.height
      });

      // Canvas kontrolü
      if (!canvas || canvas.width === 0 || canvas.height === 0) {
        throw new Error('Canvas oluşturulamadı veya boyut geçersiz');
      }

      // Canvas'ın içeriğini kontrol et
      const ctx = canvas.getContext('2d');
      const sampleSize = Math.min(100, canvas.width, canvas.height);
      const imageData = ctx.getImageData(0, 0, sampleSize, sampleSize);
      const pixels = imageData.data;
      let hasContent = false;
      for (let i = 0; i < pixels.length; i += 4) {
        if (pixels[i + 3] > 10) { // Alpha channel > 10
          hasContent = true;
          break;
        }
      }
      
      if (!hasContent) {
        console.warn('Canvas boş görünüyor, yine de devam ediliyor...');
      }

      // Scroll'u geri yükle
      window.scrollTo(originalScrollX, originalScrollY);

      const imgData = canvas.toDataURL('image/png', 0.95);
      
      if (!imgData || imgData === 'data:,') {
        throw new Error('Canvas görüntüsü oluşturulamadı');
      }
      
      console.log('PDF oluşturuluyor...');
      
      // PDF oluştur
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      
      const imgWidth = pdfWidth - 10; // Margin
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      
      let heightLeft = imgHeight;
      let position = 5; // Üst margin

      // İlk sayfa
      pdf.addImage(imgData, 'PNG', 5, position, imgWidth, imgHeight);
      heightLeft -= (pdfHeight - 10);

      // Ek sayfalar
      while (heightLeft > 0) {
        position = 5;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 5, position, imgWidth, imgHeight);
        heightLeft -= (pdfHeight - 10);
      }

      console.log('PDF hazır, yeni sekmede açılıyor...');

      // PDF'i blob olarak al
      const pdfBlob = pdf.output('blob');
      
      if (!pdfBlob || pdfBlob.size === 0) {
        throw new Error('PDF blob oluşturulamadı');
      }
      
      const pdfUrl = URL.createObjectURL(pdfBlob);
      
      // Yeni sekmede aç
      const newWindow = window.open(pdfUrl, '_blank');
      
      if (newWindow) {
        console.log('PDF yeni sekmede açıldı');
        // URL'i bir süre sonra temizle
        setTimeout(() => {
          URL.revokeObjectURL(pdfUrl);
        }, 60000);
      } else {
        // Popup engellenmişse direkt indir
        console.log('Popup engellendi, direkt indiriliyor...');
        const link = document.createElement('a');
        link.href = pdfUrl;
        link.download = `${filename}-${new Date().toISOString().split('T')[0]}.pdf`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setTimeout(() => URL.revokeObjectURL(pdfUrl), 100);
      }
      
    } catch (error) {
      console.error('PDF oluşturma hatası:', error);
      console.error('Error stack:', error.stack);
      alert(`PDF oluşturulurken bir hata oluştu:\n\n${error.message}\n\nLütfen tarayıcı konsolunu kontrol edin.`);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <button
      onClick={exportToPDF}
      disabled={isExporting}
      className="bg-gradient-to-r from-red-500 to-pink-500 text-white px-4 py-2 rounded-lg hover:shadow-lg transition-all flex items-center gap-2 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
      title="PDF'e dönüştür ve yeni sekmede aç"
    >
      {isExporting ? (
        <>
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>Oluşturuluyor...</span>
        </>
      ) : (
        <>
          <FileText className="w-4 h-4" />
          <span>PDF Dönüştürme</span>
        </>
      )}
    </button>
  );
}

export default PDFExport;
