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

//Test pages (works on both)
//https://www.tumblr.com/tagged/videos
//https://www.tumblr.com/tiktoksthataregood-ish/820943412655276032

//const vidObserverConfig = {attributeFilter:["data-video-player-controls"], subtree:true};
const volume = .5; //set to your preferred default volume level from 0 to 1, inclusive
const vidObserverConfig = {attributes:true, childList:true, subtree:true};
const bodyObserverConfig = {childList: true, subtree:true};

/*
var countAdded = 0;
var countRemoved = 0;
const observeMutation = (mutationList, observer) => {
    for(const mutation of mutationList){
        if(mutation.addedNodes.length > 0){
            countAdded += 1;
        }else{
            countRemoved += 1;
        }
    }
    console.log(`countAdded ${countAdded} countRemoved ${countRemoved}`);
}*/
/*
const checkForVid = (el) => {
    try{
        return el.matches("video:not([controls]):has(+div)");
    }
    catch(e){
        return false;
    }
}*/
const observeVidParent = (mutationList, observer) => {
    const started = performance.now()
    for(const mutation of mutationList){
        //console.log(mutation.addedNodes);
        //const vids = Array.from(mutation.addedNodes).filter(checkForVid);
        const added = (Array.from(mutation.addedNodes)).filter((el)=>el instanceof Element); //operate only on Elements not Nodes
        if(added.length == 0){
            continue;
        }
        //for each added element we get a nodelist of each video in it, we turn the result into an array so we can flatten it, and then into a set to remove duplicates
        //debugger;
        const vids = new Set(added.reduce((acc, el)=>(acc.concat(Array.from(el.querySelectorAll("video:not([controls]):has(+div)")))), new Array()).flat(1));
        //const vids = added[0].querySelectorAll("video:not([controls]):has(+div)");
        if(vids.size > 0){
            //debugger;
            observer.disconnect(); //disconnect the observer until we're done making changes so our own changes aren't observed
            //const vids = mutationList.addedNodes.filter((el)=>el.tagName == "VIDEO");
            for (const vid of vids){
                vid.setAttribute("controls", "true");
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
                (parentDiv.querySelector("video[controls]")).volume = volume; //doesnt work, I think this might need to be done after the clone is appended
                //vid.nextSibling.setAttribute("data-video-player-controls", "false"); //setting this to false beforehand doesn't affect anything, tumblr changes the value when you hover over the video
                //const vidObserver = new MutationObserver((mutationList, observer)=>forceDefaultControls(mutationList, observer, vid.parentNode));
                //vidObserver.observe(vid.parentNode, vidObserverConfig);
            }
            observer.observe(document.body, bodyObserverConfig);
        }
    }
    console.log(performance.now() - started); //check performance. This function takes usually 0 to 3 milliseconds with one run taking 10. With the frequency it runs that should be fine.
};

//test observer
//const bodyObserver = new MutationObserver(observeMutation);

//set up an observer to check for new videos, e.g. loaded by scrolling down on the page
const bodyObserver = new MutationObserver(observeVidParent);
bodyObserver.observe(document.body, bodyObserverConfig);
//Do a first check for videos added before this script runs
observeVidParent({addedNodes:document.body}, bodyObserver);
