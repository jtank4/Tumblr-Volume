// ==UserScript==
// @name	Tumblr Volume
// @license	MIT
// @namespace	https://github.com/jtank4/Tumblr-Volume
// @version	0.5.0
// @description	A TamperMonkey userscript that erases the tumblr video/audio controls and uses the default browser controls
// @match	*://*.tumblr.com/*
// @downloadURL https://update.greasyfork.org/scripts/613329/Tumblr%20Volume.user.js
// @updateURL https://update.greasyfork.org/scripts/613329/Tumblr%20Volume.meta.js
// ==/UserScript==

//Test pages (works on both)
//https://www.tumblr.com/tagged/videos
//https://www.tumblr.com/tiktoksthataregood-ish/820943412655276032

const volume = .5; //set to your preferred default volume level from 0 to 1, inclusive
const bodyObserverConfig = {childList: true, subtree:true};

const observeVidParent = (mutationList, observer) => {
    //const started = performance.now()
    for(const mutation of mutationList){
        const added = (Array.from(mutation.addedNodes)).filter((el)=>el instanceof Element); //operate only on Elements not Nodes
        if(added.length == 0){
            continue;
        }
        //for each added element we get a nodelist of each video in it, we turn the result into an array so we can flatten it, and then into a set to remove duplicates
        const vids = new Set(added.reduce((acc, el)=>(acc.concat(Array.from(el.querySelectorAll("video:not([controls]):has(+div)")))), new Array()).flat(1));
        if(vids.size > 0){
            observer.disconnect(); //disconnect the observer until we're done making changes so our own changes aren't observed
            for (const vid of vids){
                vid.setAttribute("controls", "true");
                const vidParent = vid.parentNode;
                const siblings = vidParent.querySelectorAll(":scope > :not(video)");
                //This removes the mute button that is on videos by default
                for (const sibling of Array.from(siblings)){
                    vidParent.removeChild(sibling);
                }
                //this clones and replaces the whole structure around the video in order to remove event listeners Tumblr puts on it. If the listeners are left there they would recreate the controls we don't want
                const vid5upDiv = vid.parentNode.parentNode.parentNode.parentNode.parentNode;
                const vid5upDivClone = vid5upDiv.cloneNode(true);
                const parentDiv = vid5upDiv.parentNode;
                parentDiv.removeChild(vid5upDiv);
                parentDiv.appendChild(vid5upDivClone);
                //finally after the clone/replace operation set the default volume (if done before the clone the setting is lost)
                (parentDiv.querySelector("video[controls]")).volume = volume;
            }
            observer.observe(document.body, bodyObserverConfig);
        }
    }
    //console.log(performance.now() - started); //check performance. This function takes usually 0 to 3 milliseconds with some taking 8-11 milliseconds. With the frequency it runs that should be fine.
};
//debugger;
//set up an observer to check for new videos, e.g. loaded by scrolling down on the page
const bodyObserver = new MutationObserver(observeVidParent);
bodyObserver.observe(document.body, bodyObserverConfig);
//Do a one time check for videos added before this script runs
observeVidParent({addedNodes:document.body}, bodyObserver);
