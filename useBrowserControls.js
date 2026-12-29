// ==UserScript==
// @name	Tumblr Volume
// @license	MIT
// @namespace	https://github.com/jtank4/Tumblr-Volume
// @version	0.1.0
// @description	A TamperMonkey userscript that erases the tumblr video/audio controls and uses the default browser controls
// @match	*://*.tumblr.com/*
// @downloadURL https://update.greasyfork.org/scripts/613329/Tumblr%20Volume.user.js
// @updateURL https://update.greasyfork.org/scripts/613329/Tumblr%20Volume.meta.js
// ==/UserScript==

//const vidObserverConfig = {attributeFilter:["data-video-player-controls"], subtree:true};
const volume = .5;
const vidObserverConfig = {attributes:true, childList:true, subtree:true};
const bodyObserverConfig = {childList: true, subtree:true};

const observeVidParent = (mutationList, observer) => {
    //debugger;
    const vids = document.querySelectorAll("video:not([controls]):has(+div)");
    if(vids && vids.length > 0){
        observer.disconnect(); //disconnect the observer until we're done making changes so our own changes aren't observed
        //const vids = mutationList.addedNodes.filter((el)=>el.tagName == "VIDEO");
        for (const vid of vids){
            vid.setAttribute("controls", "true");
            vid.volume = volume; //doesnt work, I think this might need to be done after the clone is appended
            const vidParent = vid.parentNode;
            const siblings = vidParent.querySelectorAll(":scope > :not(video)");
            for (const sibling of Array.from(siblings)){
                vidParent.removeChild(sibling);
            }
            const vid5upDiv = vid.parentNode.parentNode.parentNode.parentNode.parentNode;
            const vid5upDivClone = vid5upDiv.cloneNode(true);
            const parentDiv = vid5upDiv.parentNode;
            parentDiv.removeChild(vid5upDiv);
            parentDiv.appendChild(vid5upDivClone);
            //vid.nextSibling.setAttribute("data-video-player-controls", "false"); //setting this to false beforehand doesn't affect anything, tumblr changes the value when you hover over the video
            //const vidObserver = new MutationObserver((mutationList, observer)=>forceDefaultControls(mutationList, observer, vid.parentNode));
            //vidObserver.observe(vid.parentNode, vidObserverConfig);
        }
        observer.observe(document.body, bodyObserverConfig);
    }
};

//set up an observer to check for new videos, e.g. loaded by scrolling down on the page
const bodyObserver = new MutationObserver(observeVidParent);
bodyObserver.observe(document.body, bodyObserverConfig);
//Do a first check for videos added before this script runs
//observeVidParent({addedNodes:document.body}, bodyObserver);
