// ==UserScript==
// @name	Tumblr Volume
// @license	MIT
// @namespace	https://github.com/jtank4/Tumblr-Volume
// @version	0.1.1
// @description	A TamperMonkey userscript that erases the tumblr video/audio controls and uses the default browser controls
// @match	*://*.tumblr.com/*
// @downloadURL https://update.greasyfork.org/scripts/613329/Tumblr%20Volume.user.js
// @updateURL https://update.greasyfork.org/scripts/613329/Tumblr%20Volume.meta.js
// ==/UserScript==

//const vidObserverConfig = {attributeFilter:["data-video-player-controls"], subtree:true};
const vidObserverConfig = {attributes:true, childList:true, subtree:true};
const removeTumblrControls = () => {
}
const forceDefaultControls = (mutationList, observer, observedNode) => {
    debugger;
    observer.disconnect();
    const divs = observedNode.querySelectorAll("div");
    for(const div of divs){
        observedNode.removeChild(div);
    }/*
    for (const mutation of mutationList){
        mutation.target.setAttribute("data-video-player-controls", false);
        console.log("set data-video-player-controls false");
        /*const tumblrControls = mutation.addedNodes.filter((el) => el.getAttribute("data-video-player-controls") == "true");
        for (const tumblrControl of tumblrControls){
            tumblrControl.setAttribute("data-video-player-controls", false);
            //tumblrControl.setStyle("display:none");
            //tumblrControl.parentNode.querySelector("[aria-label]='Mute sound'").setStyle("display:none");
        }
    }*/
    observer.observe(observedNode, (subMutationList, subObserver)=>vidObserverConfig(subMutationList, subObserver, observedNode));
};
const observeVidParent = (mutationList, observer) => {
    if(mutationList.addedNodes){
        debugger;
        //const vids = mutationList.addedNodes.filter((el)=>el.tagName == "VIDEO");
        const vids = document.querySelectorAll("video"); //video:not([controls])
        for (const vid of vids){
            vid.setAttribute("controls", "true");
            //vid.nextSibling.setAttribute("data-video-player-controls", "false"); //setting this to false beforehand doesn't affect anything, tumblr changes the value when you hover over the video
            const vidObserver = new MutationObserver((mutationList, observer)=>forceDefaultControls(mutationList, observer, vid.parentNode));
            vidObserver.observe(vid.parentNode, vidObserverConfig);
        }
    }
};
//set up an observer to check for new videos, e.g. loaded by scrolling down on the page
const bodyObserver = new MutationObserver(observeVidParent);
bodyObserver.observe(document.body, {childList: true, subtree:true});
//Do a first check for videos added before this script runs
observeVidParent({addedNodes:document.body}, null);
