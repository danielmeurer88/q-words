
export type EasyTooltipOptions = {
    text?: string;
    htmlContent?: HTMLElement[];
    noDefaultClass?: boolean;
    classes?: string[];
    duration?: number;
    prefix?: string;
    anchorName?: string;
};

const helper = {
    viewTrUniqueNumber: 0
};

export function addEasyTooltip(target: HTMLElement, opt: EasyTooltipOptions) {

    const num = helper.viewTrUniqueNumber;
    helper.viewTrUniqueNumber = num + 1;

    opt.prefix ||= 'easy-';
    opt.anchorName ||= '--' + opt.prefix + 'anchor-name';

    const defClass = opt.prefix + 'tooltip-default-class-' + num;

    if (!opt.anchorName.startsWith('--')) {
        opt.anchorName = '--' + opt.anchorName;
    }

    const styleEl = addTooltipStyleToHead(opt.prefix, opt.anchorName, num, defClass);

    const t = document.createElement('div')!;
    
    const remFn = () => {
        const transition = document.startViewTransition(() => {
            t.remove();
        });
        transition.finished.then(() => {
            styleEl.remove();
        });
    };

    if (target.nextElementSibling) {
        target.parentElement?.insertBefore(t, target.nextElementSibling);
    } else {
        target.parentElement?.appendChild(t);
    }

    if (opt.duration) {
        setTimeout(() => remFn(), opt.duration);
    }

    if (!opt.noDefaultClass) {
        t.classList.add(defClass);
    }
    

    if (opt.classes) {
        t.classList.add(...opt.classes);    
    }

    if (opt.text) {
        t.innerText = opt.text;
    }

    if (opt.htmlContent) {
        t.append(...opt.htmlContent);
    }
    
    // so that you are not overwriting existing anchornames
    const listOfAnchorNames = (target.style.anchorName + '').split(',').filter(name => !!name).map(name => name.trim());

    if (!listOfAnchorNames.includes(opt.anchorName)) {
        listOfAnchorNames.push(opt.anchorName);
        target.style.anchorName = listOfAnchorNames.join(',');
    }

    return {
        removeTooltip: remFn,
    };

}


function addTooltipStyleToHead(prefix: string, anchorName: string, num: number, defaultClass: string) {

    console.log('addTooltipStyleToHead', num);

    const styleId = prefix + 'TooltipStyleId-' + num;

    const viewTransitionName = prefix + 'view-transition-name-num-' + num;
    const aniDuration = '300ms';

    let styleEl = document.head.querySelector('style#' + styleId) as HTMLStyleElement;

    if (styleEl) {

        // maybe style was found but 

        return styleEl;
    }

    const style = `
    
        /* all elements that have a .defaultClass as a direct child -> parent selector */
        *:has(> .${defaultClass}) {
            anchor-scope: all;
        }

        .${defaultClass} {
            position: fixed;
            position-anchor: ${anchorName};
            
            /* would be position-try: --bottom-right */

            top: calc(anchor(bottom) + 1ch);
            right: calc(anchor(right) + 1ch);
            bottom: unset;
            left: unset;
            /**/
            
            position-try: --bottom-left, --top-left;

            opacity: 1;
            transition-property: opacity;
            transition-duration: ${aniDuration};
            transition-timing-function: ease-in-out;

            @starting-style {
                opacity: 0;
            }

            padding: 1ch 1.5ch;
            border: 2px solid;
            border-radius: 1ch;
            corner-shape: squircle;

            view-transition-name: ${viewTransitionName};

            background-color: white;
            color: black;
            border-color: #333;


            @media (prefers-color-scheme: dark) {
                background-color: black;
                color: white;
                border-color: #aaa;
            }

        }

        @position-try --bottom-left {
            top: anchor(bottom);
            right: anchor(left);
            bottom: unset;
            left: unset;
        }

        @position-try --top-left {
            top: unset;
            right: anchor(center);
            bottom: anchor(top);
            left: unset;
        }

        ::view-transition-old(${viewTransitionName}) {
          animation: fade-out ${aniDuration} ease-in forwards;
          z-index: 10000000000;
        }

        @keyframes fade-out {
          from {
            opacity: 1;
          }
          to {
            opacity: 0;
          }
        }

    `;

    styleEl = document.createElement('style');
    styleEl.setAttribute('id', styleId);
    styleEl.innerText = style;
    document.head.appendChild(styleEl);

    return styleEl;

}
