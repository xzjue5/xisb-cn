// @ts-nocheck
//
////////////////////////////////////////////////////////////////////////////////////////////////////
;(function ($) {
    tbCtx.storage = {
        set: function(key, value) {
            localStorage.setItem(key, JSON.stringify(value))
        },
        get: function(key) {
            return JSON.parse(localStorage.getItem(key))
        },
        remove: function(key) {
            localStorage.removeItem(key)
        }
    }

    tbCtx.notice = function (content, type, width) {
        if (!content) return
        if (!width) {
            width = '220px'
        }

        type = type ? type : 'success'

        if (!$('.tb-notice').length) {
            $('body').append('<div class="tb-notice tb-rds '+type+'" style="min-width: ' + width + '"></div>')
        }

        $('.tb-notice')
            .stop(true)
            .html(tboslang[content] || content)
            .removeClass('success error')
            .addClass(type)
            .fadeIn(300)
            .delay(2000)
            .fadeOut(300)
    }

    tbCtx.lang_replace = function (content, text, code) {
        if (!text || !code || !content) {
            return content
        }

        return content.replace(text, tboslang[code])
    }

    tbCtx.validator = {
        checkEmail: function (email) {
            return email && /^\w+([-+.]\w+)*@\w+([-.]\w+)*\.\w+([-.]\w+)*$/.test(email)
        },
        checkMobile: function (mobile) {
            return mobile && /^(13[0-9]|15[012356789]|16[2567]|17[012345678]|18[0-9]|19[0-9]|14[1456789]|12[0])[0-9]{8}$/.test(mobile)
        },
        checkNum: function(val) {
            return val && /^\d+$/.test(val)
        }
    }

    $.fn.serializeObject = function () {
        var obj = {}
        $.each(this.serializeArray(), function (i, param) {
            if (!(param.name in obj)) {
                obj[param.name] = param.value.trim()
            }
        })
        return obj
    }

    tbCtx.update_vc_params = function(obj) {
        tbCtx.vc_params = obj
    }

    tbCtx.reset_vc_params = function () {
        if (!tbCtx.vc_params || !tbCtx.vc_params.ele) return
        tbCtx.vc_params.ele.removeClass('disabled')
        tbCtx.vc_params = ''
    }

    tbCtx.toggle_scroll = function (type) {
        type = type ? type : 'hide'
        $('body')[type == 'hide' ? 'addClass' : 'removeClass']('hide')
    }
})(jQuery)

//
////////////////////////////////////////////////////////////////////////////////////////////////////
;(function ($) {
    tbCtx.like_install = install
    tbCtx.event.like = handleLike

    var likes = $('.tb-like')
    if (likes.length) {
        install(likes)
    }

    function install(likes) {
        var likeArr = tbCtx.storage.get('like') || []
        likes.each(function (i, ele) {
            var jEle = $(ele)
            likeArr.indexOf(parseInt(jEle.attr('data-id'))) != -1 && jEle.addClass('icon-like-active')
        })
    }

    function handleLike(ele) {
        ele.addClass('disabled')

        var id = ele.data('id')
        var likeArr = tbCtx.storage.get('like') || []
        var classMethod = 'addClass'
        var op = 1

        if (likeArr.indexOf(id) != -1) {
            classMethod = 'removeClass'
            op = -1
            likeArr = likeArr.filter(function (item) {
                return item !== id
            })
        } else {
            likeArr.push(id)
        }

        $.ajax({
            url: tbCtx.ajaxUri,
            type: 'POST',
            dataType: 'json',
            data: {
                action: 'tb_updata_like',
                id: id,
                op: op
            },
            success: function (data, textStatus) {
                tbCtx.storage.set('like', likeArr)

                ele[classMethod]('icon-like-active')
                    .html(data.count + (ele.attr('data-suffix') || ''))
                    .removeClass('disabled')

                data.msg && tbCtx.notice(data.msg, 'success')
            },
            error: function (xhr, str, err) {
                ele.removeClass('disabled')
                // console.error(err)
            },
        })
    }
})(jQuery)

//
////////////////////////////////////////////////////////////////////////////////////////////////////
;(function ($) {
    tbCtx.lazyload = function (ele, type) {
        if (!ele.length) return
        if (!type) {
            type = 'thumb'
        }

        function load() {
            ele.lazyload({
                data_attribute: 'src',
                placeholder: tbCtx['default_' + type],
                threshold: 300,
                failure_limit: 50
            })
        }

        if (!ele.lazyload) {
            $.getScript(tbCtx.themeUri + '/assets/js/libs/lazyload.min.js', function () {
                load()
            })
        } else {
            load()
        }
    }

    var thumbs = $('.tb-thumb img')
    var avatar = $('.comment-main .item-avatar')
    if (thumbs.length || avatar.length) {
        thumbs.length && tbCtx.lazyload(thumbs)
        avatar.length && tbCtx.lazyload(avatar, 'avatar')
    }
})(jQuery)

//
////////////////////////////////////////////////////////////////////////////////////////////////////
;(function ($) {
    var gap = 24
    var article_loading = false
    var body = $('body')
    var is_phone = body.hasClass('is-phone')
    var header_fix = body.hasClass('header-fix')

    // 回顶部
    tbCtx.event.scroll_top = function () {
        $('html,body').animate({ scrollTop: 0 }, 300)
    }

    function toggleScrollTop(scrollTop) {
        var scrollEle = $('.scroll-top')
        scrollTop > 300 ? scrollEle.fadeIn() : scrollEle.fadeOut()
    }

    // 小屏菜单点击后滚动到中间
    function scroll_menu() {
        if (!$('.tb-header').hasClass('menu-fix')) {
            return
        }

        var screen_w = $(window).width()
        if (screen_w > 890) {
            return
        }

        var ele = $('.top-nav > .current-menu-item').length ? $('.top-nav > .current-menu-item') : $('.top-nav > .current-menu-ancestor')
        ele.length && $('.top-nav').animate({ scrollLeft: ele.offset().left + ele.width() / 2 - screen_w / 2 }, 500)
    }

    // 首页-滚动到可视区域动画
    function module_animate(scrollTop) {
        var animate = $('.tb-animate')
        if (!animate.length) {
            return
        }

        animate.each(function () {
            var _this = $(this)

            if (_this.hasClass('tb-animate-active')) {
                return true
            }

            var d_h = $(window).height()
            var offsetTop = _this.offset().top

            var ele_half = offsetTop + _this.height() / 2
            if (ele_half >= scrollTop && ele_half <= scrollTop + d_h) {
                handle_animate(_this)
            }
        })
    }

    function handle_animate(ele) {
        ele.addClass('tb-animate-active')
        if (ele.hasClass('digitalize-count')) {
            var count = parseInt(ele.text())
            !isNaN(count) &&
                ele.attr('counter', 0).animate(
                    {
                        counter: count,
                    },
                    {
                        duration: 2000,
                        easing: 'swing',
                        step: function (now) {
                            ele.text(Math.ceil(now))
                        },
                    }
                )
        }
    }

    // 触底自动加载文章
    function autoLoadArticle(scrollTop) {
        if (!$('.post-list').length) return

        var last_post = $('.post-list .post-item' + ':last-child')
        if (!last_post.length) return

        var auto_load = $('.tb-auto-paginate')
        if (auto_load.attr('data-href') && scrollTop + $(window).height() >= last_post.offset().top + last_post.outerHeight()) {
            auto_load.fadeIn()

            // 超过最大加载页数
            var max = auto_load.attr('data-max')
            if (!(max && parseInt(max) <= parseInt(auto_load.attr('data-current')))) {
                tbCtx.event.load_posts(auto_load)
            }
        }
    }

    tbCtx.event.load_posts = function (ele) {
        if (article_loading) return
        article_loading = true

        ele.html('<span class="tb-spin"></span>')

        var next_url = ele.attr('data-href')
        $.ajax({
            type: 'get',
            url: next_url,
            success: function (data) {
                var max = ele.attr('data-max')
                if (!(max && parseInt(max) == parseInt(ele.attr('data-current')))) {
                    ele.hide()
                }

                var list = $(data).find('.post-list .post-item')
                var likes = list.find('.icon-like')
                likes.length && tbCtx.like_install(list.find('.icon-like'))

                var next_link = $(data).find('.tb-auto-paginate').attr('data-href')
                if (next_link) {
                    ele.attr('data-href', next_link)
                        .attr('data-current', $(data).find('.tb-auto-paginate').attr('data-current'))
                        .attr('data-event', $(data).find('.tb-auto-paginate').attr('data-event'))
                        .html($(data).find('.tb-auto-paginate').html())
                } else {
                    ele.remove()
                }

                $('.post-list').append(list)
                article_loading = false

                autoLoadArticle(0)

                tbCtx.lazyload(list.find('.tb-thumb img'))
            },
        })
    }

    // 侧栏随动
    function sideRollInit(gap) {
        var sidebar = $('.tb-sidebar')
        var roll = sidebar.attr('data-roll') ? sidebar.attr('data-roll').split(' ') : []
        var items = sidebar.children('.widget')
        var fixed_h = 0
        for (var i = 0; i < roll.length; i++) {
            var dom = items.eq(roll[i] - 1)
            if (!dom.length) {
                continue
            }
            fixed_h += dom.outerHeight(true)
        }
        return {
            canRoll: sidebar.length && roll.length && items.length && !is_phone,
            sidebar: sidebar,
            side_h: sidebar.height() - gap,
            roll: roll,
            items: items,
            fixed_h: fixed_h,
        }
    }

    function sideRollHandle(scrollTop, side, gap) {
        var doc_h = $(document).height()
        var side_top = side.sidebar.offset().top
        var footer_h = $('.tb-footer').outerHeight()
        var header_h = header_fix ? $('.tb-header').outerHeight() : 0
        var side_top_menu = side_top - header_h

        if (scrollTop > side_top_menu + side.side_h) {
            var top = 0
            for (var i = 0; i < side.roll.length; i++) {
                var dom = side.items.eq(side.roll[i] - 1)

                if (!dom.length) {
                    break
                }

                if (scrollTop > doc_h - footer_h - header_h - gap - side.fixed_h) {
                    dom.removeClass('tb-fix-top')
                        .addClass('tb-fix-bottom')
                        .css('top', doc_h - footer_h - header_h - side.fixed_h - side_top_menu + top)
                } else {
                    dom.removeClass('tb-fix-bottom')
                        .addClass('tb-fix-top')
                        .css('top', header_h + gap + top)
                }
                top += dom.outerHeight(true)
            }
        } else {
            side.items.removeClass('tb-fix-top tb-fix-bottom').css('top', '')
        }
    }

    // 默认执行，避免每页帖子数较小时未出现滚动条
    $(window).load(function () {
        var w_scroll_top = $(window).scrollTop()
        autoLoadArticle(w_scroll_top)
        module_animate(w_scroll_top)
    })

    function scrollHandle(handle) {
        $(window).scroll(function () {
            handle($(window).scrollTop())
        })
    }

    scroll_menu()
    var side = sideRollInit(gap)
    scrollHandle(function (arg) {
        toggleScrollTop(arg)
        autoLoadArticle(arg)
        module_animate(arg)
        side.canRoll && sideRollHandle(arg, side, gap)
    })
})(jQuery)

//
////////////////////////////////////////////////////////////////////////////////////////////////////
;(function ($) {
    var box = $('.tb-share')

    tbCtx.shareInfo = {
        link: document.URL,
        title: document.title,
        desc: $('meta[name="description"]').length ? $('meta[name="description"]').attr('content') : '',
        imgUrl: tbCtx.share_img,
    }

    // pc端分享
    if ($('body').hasClass('mobile-share-on')) {
        var url = location.href.split('#')[0]
        getAccessToken(url).done(function (res) {
            if (res.result) {
                $.getScript('https://res.wx.qq.com/open/js/jweixin-1.6.0.js', function () {
                    sdkShare()
                })
            } else {
                console.log(res)
            }
        })
    } else if (box.length) {
        // install()
        tbCtx.event.share = handleShare
        tbCtx.event.qrcode_close = closeQrcode
    }

    function closeQrcode() {
        $('.tb-qrcode-in').animate(
            {
                top: '100%',
                opacity: 0,
            },
            500,
            function () {
                $('.tb-qrcode').hide()
            }
        )
    }

    function handleShare(ele) {
        var type = ele.data('type')
        var url = ''
        switch (type) {
            case 'qq':
                url =
                    'http://connect.qq.com/widget/shareqq/index.html?url=' +
                    tbCtx.shareInfo.link +
                    '&title=' +
                    tbCtx.shareInfo.title +
                    '&desc=' +
                    tbCtx.shareInfo.desc +
                    '&pics=' +
                    tbCtx.shareInfo.imgUrl +
                    '&summary=' +
                    tbCtx.shareInfo.title
                break
            case 'weibo':
                url =
                    'https://service.weibo.com/share/share.php?url=' +
                    tbCtx.shareInfo.link +
                    '&title=' +
                    tbCtx.shareInfo.title +
                    '&pic=' +
                    tbCtx.shareInfo.imgUrl
                break
            case 'wechat':
                $('.tb-qrcode').length ||
                    $('body').append(
                        '<div class="tb-qrcode"><div class="tb-qrcode-mask" data-event="qrcode_close"></div><div class="tb-qrcode-in"><span class="tbfa icon-close" data-event="qrcode_close"></span><img src="http://api.asilu.com/qrcode/?t=' +
                            tbCtx.shareInfo.link +
                            '"><p>' +
                            tboslang['1014'] +
                            '</p></div></div>'
                    ),
                    $('.tb-qrcode').show().find('.tb-qrcode-in').animate(
                        {
                            top: '50%',
                            opacity: 1,
                        },
                        500
                    )
                break
            case 'douban':
                url =
                    'http://shuo.douban.com/!service/share?href=' +
                    tbCtx.shareInfo.link +
                    '&name=' +
                    tbCtx.shareInfo.title +
                    '&title=' +
                    tbCtx.shareInfo.desc +
                    '&image=' +
                    tbCtx.shareInfo.imgUrl
                break
            case 'qzone':
                url =
                    'http://sns.qzone.qq.com/cgi-bin/qzshare/cgi_qzshare_onekey?url=' +
                    tbCtx.shareInfo.link +
                    '&title=' +
                    tbCtx.shareInfo.title +
                    '&desc=' +
                    tbCtx.shareInfo.desc +
                    '&pics=' +
                    tbCtx.shareInfo.imgUrl
                break
            case 'line':
                url = 'http://line.naver.jp/R/msg/text/?' + tbCtx.shareInfo.title + '%0D%0A' + tbCtx.shareInfo.link
                break
            case 'twitter':
                url = 'https://twitter.com/intent/tweet?text=' + tbCtx.shareInfo.title + '&url=' + tbCtx.shareInfo.link
                break
            case 'facebook':
                url =
                    'https://www.facebook.com/sharer/sharer.php?u=' +
                    tbCtx.shareInfo.link +
                    '&title=' +
                    tbCtx.shareInfo.title +
                    '&description=' +
                    tbCtx.shareInfo.desc
                break
            case 'telegram':
                url = 'https://telegram.me/share/url?text=' + tbCtx.shareInfo.title + '&url=' + tbCtx.shareInfo.link
                break
            case 'skype':
                url = 'https://web.skype.com/share?text=' + tbCtx.shareInfo.title + '&url=' + tbCtx.shareInfo.link
                break
        }

        url && window.open(url)
    }

    function sdkShare() {
        wx.config({
            debug: false,
            appId: tbCtx.appID,
            timestamp: tbCtx.wx.timestamp,
            nonceStr: tbCtx.wx.nonceStr,
            signature: tbCtx.wx.signature,
            jsApiList: ['updateAppMessageShareData', 'updateTimelineShareData', 'onMenuShareWeibo'],
        })

        wx.ready(function () {
            wx.updateAppMessageShareData(tbCtx.shareInfo)
            wx.updateTimelineShareData(tbCtx.shareInfo)
            wx.onMenuShareWeibo(tbCtx.shareInfo)
        })
    }

    function getAccessToken(url) {
        return $.ajax({
            url: tbCtx.ajaxUri,
            type: 'GET',
            data: {
                action: 'wx_signature',
                url: url,
            },
            dataType: 'json',
            success: function (data) {
                if (data.result) {
                    window.tbCtx.wx = {
                        appId: tbCtx.appID,
                        timestamp: data.info.timestamp,
                        nonceStr: data.info.nonceStr,
                        signature: data.info.signature,
                    }
                } else {
                    // console.error(tboslang[data.errormsg])
                }
            },
            error: function (xhr, str, err) {
                // console.error(xhr, str, err)
            },
        })
    }
})(jQuery)

//
////////////////////////////////////////////////////////////////////////////////////////////////////
;(function ($) {
    window.Swiper = null

    function load_swiper(callback) {
        if (!window.Swiper) {
            $.getScript( '/static/swiper.min.js', function () {
                callback()
            })
        } else {
            callback()
        }
    }

    function init_swiper(selector, params) {
        var arg = params
            ? params
            : {
                  loop: true,
                  speed: 800,
                  autoplay: {
                      delay: 5000,
                      disableOnInteraction: false,
                  },
                  pagination: {
                      el: '.swiper-pagination',
                      clickable: true
                  },
                  navigation: {
                      nextEl: '.swiper-next',
                      prevEl: '.swiper-prev'
                  }
              }

        new Swiper(selector, arg)
    }

    var init_m_swiper = $('.tb-m-swiper').length && $('.tb-m-swiper .swiper-slide').length > 0
    var init_w_swiper = $('.tb-widget-swiper').length && $('.tb-widget-swiper .swiper-slide').length > 0
    var init_f_swiper = $('.tb-m-feedback').length && $('.tb-m-feedback .swiper-slide').length > 0

    if(!init_m_swiper && !init_w_swiper && !init_f_swiper) {
        return
    }
    
    load_swiper(function () {
        if(init_m_swiper) {
            $('.tb-m-swiper').each(function() {
                var id = '#' + $(this).attr('id')
                
                if($(id + ' .swiper-slide').length <= 1) {
                    return true
                }

                var delay = $(this).attr('data-delay')

                init_swiper(id, {
                    loop: true,
                    speed: 800,
                    autoplay: {
                        delay: delay ? delay : 5000,
                        disableOnInteraction: false,
                    },
                    pagination: {
                        el: '.swiper-pagination',
                        clickable: true
                    },
                    navigation: {
                        nextEl: '.swiper-next',
                        prevEl: '.swiper-prev'
                    },
                    on: {
                        init: function () {
                            this.slides.eq(0).addClass('tb-slide-active')
                        },
                        transitionStart: function () {
                            for (var i = 0; i < this.slides.length; i++) {
                                this.slides.eq(i).removeClass('tb-slide-active')
                            }
                        },
                        transitionEnd: function () {
                            this.slides.eq(this.activeIndex).addClass('tb-slide-active')
                        }
                    }
                })
            })
        }
            
        init_w_swiper && init_swiper('.tb-widget-swiper')
        init_f_swiper &&
            init_swiper('.tb-m-feedback .tb-c-w', {
                slidesPerView: 3,
                spaceBetween: 48,
                loop: true,
                speed: 800,
                autoplay: {
                    delay: 6000,
                    disableOnInteraction: false,
                },
                pagination: {
                    el: '.swiper-pagination',
                    clickable: true
                },
                breakpoints: {
                    890: {
                        slidesPerView: 1,
                        spaceBetween: 24
                    },
                    1024: {
                        slidesPerView: 2,
                        spaceBetween: 24
                    }
                }
            })
    })
        
})(jQuery)

//
////////////////////////////////////////////////////////////////////////////////////////////////////
;(function ($) {
    var body = $('body')
    var is_m_center = body.hasClass('menu-center')
    if(is_m_center) {
        get_not_center()
    }

    auto_wraper()
    menu_center()

    function get_not_center() {
        var left_w = $('.logo').width() + 48
        var right_w = 0

        var contacts = $('.tb-contacts')
        if(contacts.length) {
            right_w += contacts.width()
        }

        var search = $('.tb-search-form')
        if(search.length) {
            right_w += search.width()
        }

        var max = left_w > right_w ? left_w : right_w

        var top_nav = $('.top-nav')
        nav_width = top_nav.width()
        var win_width = $(window).width()
        var wraper_w = parseInt(tboslang.con_width)
        var con_width = win_width > wraper_w ? wraper_w : win_width
        
        if(con_width - max * 2 - nav_width <= 0) {
            top_nav.removeClass('nav-menu-center')
            top_nav.css('width', '')
        } else {
            top_nav.addClass('nav-menu-center')
            top_nav.css('width', nav_width)
        }
    }

    function menu_center() {
        if (!is_m_center) {
            return
        }

        get_not_center()
    }

    // 菜单-吸顶
    function auto_wraper() {
        if (!body.hasClass('header-fix')) {
            return
        }

        var h = $('.tb-header').outerHeight()
        if (h != tbCtx.header_h) {
            tbCtx.header_h = parseFloat(h)
            body.css('padding-top', h)
        }
    }

    var timer = null
    $(window).resize(function () {
        if(timer) {
            return
        }

        timer = setTimeout(function() {
            auto_wraper()
            menu_center()
            timer = null
        }, 300)
    })
})(jQuery)


//
////////////////////////////////////////////////////////////////////////////////////////////////////
;(function ($) {
    var code_modal = $('.tb-modal.-vercode')
    function init_code_modal(cb) {
        if (!tbCtx.vercode) { return }
        if (!code_modal.length) {
            $('body').append('<div class="tb-modal active -vercode"><div class="-mask" data-event="hide_ver_modal"></div><div class="m-inner -b tb-rds-8"><span class="tbfa icon-close" data-event="hide_ver_modal"></span><div class="-title">' + tboslang['1023'] + '</div><div class="-c" data-event="reset_code"><span class="-code">' + creat_code() + '</span><span class="tbfa icon-refresh"></span></div><input class="tb-ipt tb-base-form" name="vercode" placeholder="' + tboslang['1024'] + '"><div class="submit tb-primary-btn" data-cb="' + cb + '" data-event="handle_vercode">' + tboslang['1025'] + '</div></div></div>')
            code_modal = $('.tb-modal.-vercode')
        } else {
            code_modal.addClass('active')
            tbCtx.event.reset_code()
            $('.tb-modal .submit').attr('data-cb', cb)
        }
    }

    function creat_code(len) {
        len = len || 4
        var str = '1234567890'
        var code = ''
        for (var i = 0; i < len; i++) {
            code += str.substr(Math.floor(Math.random() * str.length), 1)
        }
        return code
    }
    
    tbCtx.event.reset_code = function () {
        code_modal.find('.-code').html(creat_code())
        code_modal.find('.icon-refresh').addClass('-rotate')

        setTimeout(function () {
            code_modal.find('.icon-refresh').removeClass('-rotate')
        }, 300)
    }

    tbCtx.event.show_vercode = function (cb, key) {
        if (key && tbCtx.vercode[key]) {
            init_code_modal(cb)
            tbCtx.toggle_scroll('hide')
        } else {
            tbCtx.event[cb]()
        }
    }

    tbCtx.event.hide_ver_modal = function (ele, e, flag) {
        code_modal.removeClass('active')
        tbCtx.toggle_scroll('show')
        !flag && tbCtx.reset_vc_params()
    }

    tbCtx.event.handle_vercode = function (e) {
        var c = $('.tb-ipt[name="vercode"]').val()
        if (!c) {
            tbCtx.notice('1024', 'error')
            return
        }

        if (!tbCtx.validator.checkNum(c) || c != code_modal.find('.-c').text().toLowerCase()) {
            tbCtx.notice('1026', 'error')
            return
        } else {
            $('.tb-ipt[name="vercode"]').val('')
            tbCtx.event.hide_ver_modal('', '', 1)
            tbCtx.event[code_modal.find('.submit').attr('data-cb')]()
        }
    }
})(jQuery)

//
////////////////////////////////////////////////////////////////////////////////////////////////////
;(function ($) {
    window.Swiper = null
    function loadSwiper(callback) {
        if (Swiper) {
            callback()
            return
        }

        $.getScript(tbCtx.themeUri + '/assets/js/libs/swiper.min.js', function () { callback() })
    }
    
    
    if (tbCtx.article_swiper) {
        init_article_swiper()
    }
    
    function init_article_swiper() {
        var article_c = $('.article-content')
        if (!article_c.length) return

        var img_arr = article_c.find('img')
        if (!img_arr.length) return

        loadSwiper(function () {
            img_arr.on('click', function () {
                var index = article_swiper_render($(this).attr('src'), img_arr)
                
                new Swiper('.-art-swiper', {
                    loop: false,
                    speed: 800,
                    zoom: true,
                    initialSlide: index,
                    navigation: {
                        nextEl: '.swiper-next',
                        prevEl: '.swiper-prev',
                    },
                    pagination: {
                        el: '.swiper-pagination',
                        type: 'fraction'
                    },
                    on: {
                        slideNextTransitionStart: function () {
                            $('.-art-swiper .swiper-slide-prev img').addClass('-swiper-no-transition')
                        },
                        slidePrevTransitionStart: function () {
                            $('.-art-swiper .swiper-slide-next img').addClass('-swiper-no-transition')
                        },
                        slideChange: function () {
                            $('.-art-swiper .-swiper-no-transition').removeClass('-swiper-no-transition')
                        }
                    }
                })
            })
        })
    }

    function article_swiper_render(active, img_arr) {
        var wraper = $('.-article-modal')
        
        var swiper_items = ''
        var index = 0
        img_arr.each(function (i, item) {
            var src = $(item).attr('src')
            if (active == src) {
                index = i
            }

            if(!wraper.length) {
                swiper_items += '<div class="swiper-slide swiper-item"><div class="swiper-zoom-container"><img alt="swiper" src="' + src + '" /></div></div>'
            }
        });

        if(!wraper.length) {
            $('body').append('<div class="tb-modal -article-modal"><div class="-mask" data-event="hide_article_modal"></div><span class="tbfa icon-close" data-event="hide_article_modal"></span><div class="-art-swiper"><div class="swiper-wrapper swiper-inner">' + swiper_items + '</div><div class="swiper-nav swiper-prev tbfa icon-forward"></div><div class="swiper-nav swiper-next tbfa icon-back"></div></div><div class="swiper-pagination"></div></div>')
        } else if(index === 0) {
            wraper.find('.swiper-wrapper').attr('style', '')
        }

        tbCtx.toggle_scroll('hide')
        $('.-article-modal').addClass('active')
        return index
    }
    

    tbCtx.event.hide_article_modal = function () {
        tbCtx.toggle_scroll('show')
        $('.-article-modal').removeClass('active')
    }
})(jQuery)

//
////////////////////////////////////////////////////////////////////////////////////////////////////
;(function ($) {
    function installComment() {
        var loading = false
        $('#commentform').submit(function () {
            if (loading) return false
            loading = true

            var submit_btn = $('#commentform').find('#submit')
            submit_btn.addClass('disabled')

            var form = {
                action: 'tb_add_comment',
            }
            var data = $(this).serializeArray()
            $.each(data, function () {
                form[this.name] = this.value
            })

            var error_code = ''
            if (!form.comment) {
                error_code = 1007
            }

            if (!error_code && form.hasOwnProperty('author') && !form.author) {
                error_code = 1008
            }

            if (!error_code && form.hasOwnProperty('email') && (!form.email || !tbCtx.validator.checkEmail(form.email))) {
                error_code = 1009
            }

            if (error_code) {
                tbCtx.notice(error_code, 'error')
                submit_btn.removeClass('disabled')
                loading = false
                return false
            }

            $.ajax({
                url: tbCtx.ajaxUri,
                type: 'POST',
                dataType: 'json',
                data: form,
                success: function (res, textStatus) {
                    if (!res.result) {
                        loading = false
                        tbCtx.notice(res.errormsg, 'error')
                    } else {
                        tbCtx.notice(res.msg, 'success')

                        $('#comment').val('')
                        $('#comment_parent').val('0')
                        $('#cancel-comment-reply-link').css('display', 'none')
                        $('#wp-temp-form-div').replaceWith($('#respond'))
                        loading = false

                        if ($('.tb-comment-wraper').hasClass('tb-cooperate-comment')) {
                            submit_btn.removeClass('disabled')
                            loading = false
                            return false
                        }

                        var approvedText = res.data.approvedText ? '<span class="item-user-status">' + tboslang[res.data.approvedText] + '</span>' : ''

                        var depth = 1
                        var replyLink = ''
                        var depthReg = /depth-[0-9]+/
                        if (['0', 0].indexOf(res.data.comment_parent) == -1) {
                            var class_str = $('#comment-' + res.data.comment_parent).attr('class')
                            $.each(class_str.split(' '), function (i, item) {
                                if (depthReg.test(item)) {
                                    depth = parseInt(item.split('-')[1]) + 1
                                }
                            })
                        }
                        if (depth < res.data.max_depth && res.data.comment_approved == '1') {
                            replyLink =
                                '<a rel="nofollow" class="comment-reply-link" href="javascript:;" data-commentid="' +
                                res.data.comment_ID +
                                '" data-postid="' +
                                res.data.comment_post_ID +
                                '" data-belowelement="comment-main-' +
                                res.data.comment_ID +
                                '" data-respondelement="respond">' +
                                tboslang[res.data.replyText] +
                                '</a>'
                        }
                        comment_class = res.data.comment_class.replace(depthReg, 'depth-' + depth)

                        var commentEle =
                            '<li ' +
                            comment_class +
                            'id="comment-' +
                            res.data.comment_ID +
                            '">' +
                            '<div class="comment-main" id="comment-main-' +
                            res.data.comment_ID +
                            '">' +
                            '<div class="item-left">' +
                            '<img class="item-avatar" src="' +
                            res.data.comment_author_avatar +
                            '">' +
                            '</div>' +
                            '<div class="item-right">' +
                            '<div class="item-user">' +
                            '<span class="item-user-item">' +
                            res.data.comment_author +
                            '</span>' +
                            '<span class="item-user-item">' +
                            res.data.comment_date2 +
                            '</span>' +
                            approvedText +
                            replyLink +
                            '</div>' +
                            '<p class="item-text">' +
                            tbCtx.lang_replace(res.data.comment_parent_replay, '回复给', '1012') +
                            res.data.comment_content +
                            '</p>' +
                            '</div>' +
                            '</div>' +
                            '</li>'
                        var commentsList = $('.tb-comments-list')
                        if (res.data.comment_parent === '0') {
                            if (commentsList.length) {
                                commentsList.append(commentEle)
                            } else {
                                $('#respond').after('<ol class="tb-comments-list">' + commentEle + '</ol>')
                            }
                        } else {
                            var childEle = $('#comment-' + res.data.comment_parent + ' > .children')
                            if (childEle.length) {
                                childEle.append(commentEle)
                            } else {
                                $('#comment-' + res.data.comment_parent + ' > .comment-main').after('<ul class="children">' + commentEle + '</ul>')
                            }
                        }
                    }
                    submit_btn.removeClass('disabled')
                },
                error: function (xhr, str, err) {
                    loading = false
                    submit_btn.removeClass('disabled')
                    tbCtx.notice(JSON.stringify(err), 'error')
                },
            })
            return false
        })
    }

    $('.tb-comment-wraper').length && installComment()
})(jQuery)

//
////////////////////////////////////////////////////////////////////////////////////////////////////
;(function ($) {
    tbCtx.event.add_coop = function (submit_btn) {

        var form_ele = submit_btn.parent('.cooperate-form')
        tbCtx.update_vc_params({
            ele: submit_btn
        })
        
        submit_btn.addClass('disabled')

        if(!check()) {
            return false
        }
        
        tbCtx.event.show_vercode('s_coop', 'coop')
        return false
    }

    tbCtx.event.s_coop = function() {
        var form = check()
        if (!form) {
            return
        }
        $.ajax({
            url: tbCtx.ajaxUri,
            type: 'POST',
            dataType: 'json',
            data: form,
            success: function (res) {
                if (res.result) {
                    tbCtx.vc_params.ele.siblings('textarea').val('')
                    tbCtx.vc_params.ele.siblings('input').val('')
                }
                tbCtx.notice(res.errormsg, res.result ? 'success' : 'error')
                tbCtx.vc_params.ele.removeClass('disabled')
                return false
            },
            error: function (xhr, str, err) {
                tbCtx.vc_params.ele.removeClass('disabled')
                tbCtx.notice(JSON.stringify(err), 'error')
            },
        })
    }

    function check() {
        if(!tbCtx.vc_params || !tbCtx.vc_params.ele) {
            return false
        }
        var form = tbCtx.vc_params.ele.parent('.cooperate-form').serializeObject()
        form.action = 'tb_add_cooperate'

        var error_code = ''
        if (!form.content || form.content.length > 1000) {
            error_code = 1015
        }

        if (!error_code && (!form.name || form.name.length < 2 || form.name.length > 16)) {
            error_code = 1016
        }

        if (!error_code && form.mobile && !tbCtx.validator.checkMobile(form.mobile)) {
            error_code = 1017
        }

        if (!error_code && form.email && !tbCtx.validator.checkEmail(form.email)) {
            error_code = 1018
        }

        if (!error_code && !form.mobile && !form.email) {
            error_code = 1019
        }

        if (error_code) {
            tbCtx.notice(error_code, 'error')
            tbCtx.reset_vc_params()
            // coop_loading = false
            return false
        }

        return form
    }
})(jQuery)

//
////////////////////////////////////////////////////////////////////////////////////////////////////
;(function ($) {
    tbCtx.event.toggle_search = function (ele) {
        var search_form = $('.tb-search-form')
        var action = ele.hasClass('icon-close') ? 'blur' : 'focus'
        ele.toggleClass('icon-close')
        search_form.slideToggle(300, function () {
            search_form.find('.tb-base-form')[action]()
        })
    }

    tbCtx.event.toggle_menu = function (ele) {
        ele.toggleClass('icon-menu').toggleClass('icon-close')
        $('.top-nav').toggleClass('active')
        $('body').toggleClass('hidden')
    }

    tbCtx.event.toggle_cat_menu = function (ele) {
        ele.parent().siblings('.children').slideToggle()
        ele.toggleClass('active')
    }

    tbCtx.event.toggle_f_contact = function (ele) {
        if ($('body').hasClass('is-mobile')) {
            ele.siblings().find('.contact-tooltip').hide()
            ele.find('.contact-tooltip').toggle()
        }
    }

    tbCtx.event.toggle_lang = function (ele) {
        if ($('body').hasClass('is-mobile')) {
            $('.tb-langs-tootip').toggleClass('active')
        }
    }

    tbCtx.event.his_fold = function (ele) {
        $(ele).toggleClass('active')
        $(ele).siblings('.h-items[data-hide="h-hide"]').toggleClass('h-hide')
    }

    tbCtx.event.nav_back = function (ele) {
        if(!document.referrer) {
            window.location.href = ele.attr('data-home')
        } else {
            window.history.go(-1)
        }
    }

    tbCtx.event.video_play = function (ele) {
        var video = ele[0]
        if(video.paused) {
            video.play()
        } else {
            video.pause()
        }
    }

    $(document).on('click change', '[data-event]', function (e) {
        var ele = $(this)
        var event_type = ele.attr('data-event-type') || 'click'

        if (ele.hasClass('disabled')) {
            return
        }

        var eventMethod = ele.attr('data-event')
        if (e.type === event_type && eventMethod && tbCtx.event[eventMethod]) {
            tbCtx.event[eventMethod](ele, e)
        }
    })
})(jQuery)
