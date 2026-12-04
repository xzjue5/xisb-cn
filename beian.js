/**
 * 站点信息配置（从 beian.php 转换而来）
 * 根据当前域名动态匹配标题和备案号
 */
(function (window) {
    'use strict';

    var site_map = {
        'ixix.cn': {
            title: '九云二级域名分发系统 - 俊豪站点',
            beian: '冀ICP备2025109467号-1'
        },
        'xisb.cn': {
            title: '九云二级域名分发系统 - 俊豪站点',
            beian: '冀ICP备2025109467号-2'
        },
        'ffuu.cn': {
            title: '九云二级域名分发系统 - 俊豪站点',
            beian: '冀ICP备2025109467号-3'
        },
        'qbbb.cn': {
            title: '九云二级域名分发系统 - 俊豪站点',
            beian: '冀ICP备2025109467号-4'
        },
        'ucyy.cn': {
            title: '九云二级域名分发系统 - 俊豪站点',
            beian: '冀ICP备2025109467号-5'
        },
        'ggee.cn': {
            title: '九云二级域名分发系统 - 星纪元站点',
            beian: '浙ICP备2025162862号-2'
        },
        'ccdns.cn': {
            title: '九云二级域名分发系统 - 初创云站点',
            beian: '浙ICP备2025162862号-4'
        },
        'ikkk.cn': {
            title: '九云二级域名分发系统 - 艾酷站点',
            beian: '豫ICP备2021007325号-4'
        },
        'default': {
            title: '九云二级域名',
            beian: ''
        }
    };

    // 获取当前域名（去除端口号）
    var current_domain = window.location.hostname;

    // 获取对应的站点信息，支持子域名匹配（如 www.ixix.cn → ixix.cn）
    var site_info = site_map[current_domain] || site_map['default'];

    // 如果精确匹配失败，尝试用主域名匹配（去掉最前面的子域名部分）
    if (site_info === site_map['default']) {
        var parts = current_domain.split('.');
        if (parts.length >= 2) {
            var main_domain = parts.slice(-2).join('.');
            if (site_map[main_domain]) {
                site_info = site_map[main_domain];
            }
        }
    }

    // 暴露到全局，供页面使用
    window.site_info = site_info;

    /**
     * 获取网站标题
     */
    window.get_site_title = function () {
        return site_info.title;
    };

    /**
     * 获取备案号 HTML（与原 beian.php 中 get_beian_number() 一致）
     */
    window.get_beian_number = function () {
        return '<a href="https://beian.miit.gov.cn/" target="_blank" style="">' + site_info.beian + '</a>';
    };

    /**
     * 在 DOM 加载完成后自动填充页面中的占位元素
     * - <title> 标签中如含有 PHP 占位会被替换
     * - 页面底部备案号区域会自动填充
     */
    // 搜索引擎爬虫不覆盖标题：静态 HTML 里的 SEO 标题留给抓取端，
    // 真人浏览器（含备案审核人员）才用备案登记名覆盖
    var is_bot = /bot|crawl|spider|slurp|mediapartners|adsbot|baidu|sogou|yisou|bytestight|bytespider|360spider|haosou/i.test(navigator.userAgent);

    function applySiteInfo() {
        // 设置标题 —— 仅真人浏览器覆盖；爬虫保留静态 SEO 标题
        var titleTag = document.getElementsByTagName('title')[0];
        if (titleTag && !is_bot) {
            titleTag.textContent = site_info.title;
        }

        // 填充备案号 —— 备案链接已存在于 HTML 中，这里补充文字
        var beianLink = document.querySelector('.beian-link');
        if (beianLink) {
            if (site_info.beian) {
                beianLink.textContent = site_info.beian;
                beianLink.style.display = '';
            } else {
                // 无备案号时隐藏链接，避免出现空白链接
                beianLink.style.display = 'none';
            }
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', applySiteInfo);
    } else {
        applySiteInfo();
    }
})(window);
