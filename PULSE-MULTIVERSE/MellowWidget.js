function isInIframe() {
  try {
    return window.self !== window.top;
  } catch (e) {
    // If a strict browser security policy blocks access to window.top,
    // you are definitely inside a cross-origin iframe.
    return true;
  }
}
(function() {
    // Prevent multiple instances
    if (window.mellowtelWidget) return;
    window.mellowtelWidget = true;

    function detectTheme() {
        if ('auto' !== 'auto') return 'auto';
        
        const bgColor = window.getComputedStyle(document.body).backgroundColor;
        const rgb = bgColor.match(/\d+/g);
        if (rgb) {
            const brightness = Math.round(((parseInt(rgb[0]) * 299) + (parseInt(rgb[1]) * 587) + (parseInt(rgb[2]) * 114)) / 1000);
            return brightness > 125 ? 'light' : 'dark';
        }
        return 'light';
    }

    function getAssetUrl(type, theme) {
        const baseUrl = 'https://cdn.mellow.tel/assets';
        
        if (type === 'button') {
            return theme === 'light' 
                ? `${baseUrl}/button-dark.png`
                : `${baseUrl}/button-light.png`;
        } else if (type === 'icon') {
            return theme === 'light'
                ? `${baseUrl}/icon-dark.png`
                : `${baseUrl}/icon-light.png`;
        } else if (type === 'banner') {
            return theme === 'light'
                ? `${baseUrl}/banner-dark.png`
                : `${baseUrl}/banner-light.png`;
        }
        
        return `${baseUrl}/button-dark.png`;
    }

    function createWidget() {
        console.log('Creating widget...', 'button', 'bottom-right');
        
        const detectedTheme = "dark";
        console.log('Detected theme:', detectedTheme);
        
        const assetUrl = "https://www.pulseworld.net/_EXPRESSIONS/_PICTURES/EarnBand-Banner.jpg";
        console.log('Asset URL:', assetUrl);

        const widget = document.createElement('div');
        widget.id = 'mellowtel-widget';
        
        // Apply position styles
        const positionStyles = {"position":"fixed","bottom":"20px","right":"20px","zIndex":"9999"};
        Object.assign(widget.style, positionStyles);

        // Type-specific sizing
        if ('button' === 'button') {
            widget.style.width = '200px';
        } else if ('button' === 'icon') {
            widget.style.width = '50px';
            widget.style.height = '50px';
        } else if ('button' === 'banner') {
            if ('bottom-right'.includes('banner')) {
                widget.style.width = '100%';
                widget.style.height = '60px';
                widget.style.backgroundColor = detectedTheme === 'light' ? 'rgba(255,255,255,0.95)' : 'rgba(0,0,0,0.95)';
                widget.style.backdropFilter = 'blur(10px)';
                widget.style.display = 'flex';
                widget.style.alignItems = 'center';
                widget.style.justifyContent = 'center';
                widget.style.padding = '10px';
            } else {
                widget.style.width = '350px';
            }
        }

        const link = document.createElement('a');
        link.href = 'https://cdn.mellow.tel/redirect?invite_id=6iyeqjc693s';
        link.target = '_blank';
        link.style.display = 'block';
        link.style.textDecoration = 'none';
        
        const img = document.createElement('img');
        img.src = assetUrl;
        img.alt = 'Support YOURSELF PulseEarner@Mellowtel [EarnBand]';
        img.style.width = '100%';
        img.style.height = 'auto';
        img.style.cursor = 'pointer';
        img.style.transition = 'transform 0.2s ease, opacity 0.2s ease';
        
        // Debug image loading
        img.onload = function() {
            console.log('Image loaded successfully:', assetUrl);
        };
        img.onerror = function() {
            console.error('Image failed to load:', assetUrl);
        };
        
        // Type-specific styling
        if ('button' !== 'banner' || !'bottom-right'.includes('banner')) {
            img.style.borderRadius = '12px';
            img.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15)';
        }

        // Add hover effects
        if ('hover-scale' === 'hover-scale') {
            img.addEventListener('mouseenter', () => {
                img.style.transform = 'scale(1.05)';
            });
            img.addEventListener('mouseleave', () => {
                img.style.transform = 'scale(1)';
            });
        }

        // Behavior handling
        if ('always-visible' === 'scroll-appear') {
            widget.style.opacity = '0';
            widget.style.transform = 'bottom-right'.includes('banner') ? 'translateY(-100%)' : 'translateY(20px)';
            
            const showWidget = () => {
                if (window.scrollY > 100) {
                    widget.style.opacity = '1';
                    widget.style.transform = 'translateY(0)';
                }
            };
            
            window.addEventListener('scroll', showWidget);
            showWidget();
        } else if ('always-visible' === 'delay-appear') {
            widget.style.opacity = '0';
            setTimeout(() => {
                widget.style.opacity = '1';
            }, 3000);
        }

        link.appendChild(img);
        widget.appendChild(link);
        
        console.log('Widget created, adding to DOM...');
        
        // Insert widget
        if ('bottom-right' === 'inline') {
            const script = document.currentScript || document.querySelector('script[src*="widget.js"]');
            if (script) {
                console.log('Inserting inline widget');
                script.parentNode.insertBefore(widget, script);
            } else {
                console.log('No script found, appending to body');
                document.body.appendChild(widget);
            }
        } else if ('bottom-right'.includes('banner')) {
            console.log('Adding banner widget');
            document.body.appendChild(widget);
            // Add body padding to prevent content overlap
            if ('bottom-right' === 'banner-top') {
                document.body.style.paddingTop = '70px';
            } else if ('bottom-right' === 'banner-bottom') {
                document.body.style.paddingBottom = '70px';
            }
        } else {
            console.log('Adding fixed position widget');
            document.body.appendChild(widget);
        }
        
        console.log('Widget added to DOM');
    }

    // Initialize widget when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', createWidget);
    } else {
        createWidget();
    }
})();
    