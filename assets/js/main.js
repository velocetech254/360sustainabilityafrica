(function(){
var b=document.querySelector('.burger'),n=document.querySelector('.nav');
b.addEventListener('click',function(){var o=n.classList.toggle('open');b.setAttribute('aria-expanded',o)});
n.addEventListener('click',function(e){if(e.target.tagName==='A')n.classList.remove('open')});
var contactForm=document.querySelector('.form[action^="https://formsubmit.co/"]');
if(contactForm){
var submitButton=contactForm.querySelector('#submitBtn'),formStatus=contactForm.querySelector('#formStatus'),redirectInput=contactForm.querySelector('input[name="_next"]');
contactForm.addEventListener('submit',function(event){
event.preventDefault();
submitButton.disabled=true;
formStatus.textContent='Sending...';
fetch(contactForm.action.replace('https://formsubmit.co/','https://formsubmit.co/ajax/'),{
method:'POST',
body:new FormData(contactForm),
headers:{'Accept':'application/json'}
}).then(function(response){
return response.json().then(function(data){
if(!response.ok||!(data.success===true||data.success==='true'))throw new Error(data.message||'Form submission failed.');
window.location.assign(redirectInput.value);
});
}).catch(function(){
submitButton.disabled=false;
formStatus.textContent='Your message could not be sent. Please try again.';
});
});
}
var heroVideos=Array.from(document.querySelectorAll('.hero-video'));
if(heroVideos.length===2){
var loopStart=2.1,fadeDuration=250,fadeLead=0.35,activeVideo=heroVideos[0],standbyVideo=heroVideos[1],transitioning=false;
function handleHeroVideoTime(video){
if(video.duration<=loopStart){console.error('The home hero video is too short to start at 2.1 seconds.');return}
if(video===activeVideo&&video.currentTime>=loopStart&&!video.classList.contains('is-active')){
video.classList.add('is-active');
}
if(video!==activeVideo||transitioning||activeVideo.duration-activeVideo.currentTime>fadeLead||standbyVideo.dataset.ready!=='true')return;
transitioning=true;
standbyVideo.play().then(function(){
var previousVideo=activeVideo;
activeVideo=standbyVideo;
standbyVideo=previousVideo;
activeVideo.classList.add('is-active');
standbyVideo.classList.remove('is-active');
window.setTimeout(function(){
standbyVideo.pause();
standbyVideo.dataset.ready='false';
seekHeroVideo(standbyVideo,function(){standbyVideo.dataset.ready='true';transitioning=false});
},fadeDuration);
}).catch(function(error){
transitioning=false;
console.error('Could not continue the home hero video loop.',error);
});
}
function monitorHeroVideo(video){
if(video.dataset.monitoring==='true')return;
video.dataset.monitoring='true';
function frame(){
if(video.paused){video.dataset.monitoring='false';return}
handleHeroVideoTime(video);
if(video.paused){video.dataset.monitoring='false';return}
window.requestAnimationFrame(frame);
}
window.requestAnimationFrame(frame);
}
function playHeroVideo(video){
video.play().catch(function(error){console.error('Could not play the home hero video.',error)});
}
function seekHeroVideo(video,onReady){
if(video.readyState<1){
video.addEventListener('loadedmetadata',function(){seekHeroVideo(video,onReady)},{once:true});
return;
}
if(video.duration<=loopStart){console.error('The home hero video is too short to start at 2.1 seconds.');return}
var seekAttempts=0;
function playToLoopStart(){
video.currentTime=0;
video.play().then(function(){
function waitForLoopStart(){
if(video.currentTime>=loopStart){
video.pause();
onReady();
return;
}
window.requestAnimationFrame(waitForLoopStart);
}
window.requestAnimationFrame(waitForLoopStart);
}).catch(function(error){console.error('Could not prepare the home hero video.',error)});
}
function onSeeked(){
if(Math.abs(video.currentTime-loopStart)>0.05){
if(seekAttempts>=3){
video.removeEventListener('seeked',onSeeked);
playToLoopStart();
return;
}
seekAttempts++;
video.currentTime=loopStart;
return;
}
video.removeEventListener('seeked',onSeeked);
onReady();
}
video.addEventListener('seeked',onSeeked);
video.currentTime=loopStart;
if(!video.seeking&&Math.abs(video.currentTime-loopStart)<=0.05)onSeeked();
}
heroVideos.forEach(function(video,index){
video.muted=true;
video.preload='auto';
video.dataset.ready='false';
video.addEventListener('playing',function(){monitorHeroVideo(video)});
seekHeroVideo(video,function(){
if(index===0){playHeroVideo(video)}
else{video.dataset.ready='true'}
});
});
}
document.querySelectorAll('.bg').forEach(function(bg){var s=bg.querySelectorAll('.slide'),i=0;if(s.length<2)return;
setInterval(function(){s[i].classList.remove('on');i=(i+1)%s.length;s[i].classList.add('on')},6000)});
var shareDestinations={
x:function(title,url){return 'https://twitter.com/intent/tweet?text='+encodeURIComponent(title)+'&url='+encodeURIComponent(url)},
linkedin:function(title,url){return 'https://www.linkedin.com/sharing/share-offsite/?url='+encodeURIComponent(url)},
facebook:function(title,url){return 'https://www.facebook.com/sharer/sharer.php?u='+encodeURIComponent(url)},
whatsapp:function(title,url){return 'https://wa.me/?text='+encodeURIComponent(title+' '+url)}
};
function setupShareControls(cards,cardSelector,itemLabel){
cards.forEach(function(card){
var title=card.querySelector('h3').textContent.trim(),url=window.location.href.split('#')[0]+'#'+card.id;
card.querySelectorAll('a[data-share-platform]').forEach(function(link){
var destination=shareDestinations[link.dataset.sharePlatform];
if(destination){link.href=destination(title,url);link.target='_blank';link.rel='noopener'}
});
});
document.querySelectorAll(cardSelector+' button[data-share-platform="instagram"]').forEach(function(button){
button.addEventListener('click',function(){
var card=button.closest(cardSelector),status=card.querySelector('.share-status'),title=card.querySelector('h3').textContent.trim(),url=window.location.href.split('#')[0]+'#'+card.id;
if(navigator.share){
navigator.share({title:title,url:url}).then(function(){status.textContent='Shared using your selected app.'}).catch(function(error){if(error.name!=='AbortError')status.textContent='Sharing was not completed. Copy this '+itemLabel+' link to share it on Instagram.'});
}else if(navigator.clipboard&&window.isSecureContext){
navigator.clipboard.writeText(url).then(function(){status.textContent=itemLabel.charAt(0).toUpperCase()+itemLabel.slice(1)+' link copied. Paste it into Instagram to share.'}).catch(function(){status.textContent='Could not copy automatically. Copy this '+itemLabel+' link from your browser to share it on Instagram.'});
}else{
status.textContent='Copy this '+itemLabel+' link from your browser to share it on Instagram.';
}
});
});
}
function setupReaderCollection(options){
var grid=document.querySelector(options.gridSelector);
if(!grid)return;
var cards=Array.from(grid.querySelectorAll(options.cardSelector));
if(!cards.length)return;
var filter=options.filterSelector?document.querySelector(options.filterSelector):null;
var countEl=options.countSelector?document.querySelector(options.countSelector):null;
function render(scrollTarget){
var openCard=cards.find(function(card){return card.querySelector(options.detailsSelector).open}),visible=0;
grid.classList.toggle('has-open-item',Boolean(openCard));
cards.forEach(function(card){
var matchesFilter=!filter||filter.value==='all'||card.dataset.category===filter.value;
var show=openCard?card===openCard:matchesFilter;
card.hidden=!show;
card.classList.toggle('is-open',openCard===card);
if(show)visible++;
});
if(countEl){countEl.textContent='Showing '+visible+' '+options.itemLabel+(visible===1?'':'s')}
if(scrollTarget){
requestAnimationFrame(function(){scrollTarget.scrollIntoView({behavior:'smooth',block:'start'})});
}
}
if(filter){
filter.addEventListener('change',function(){
cards.forEach(function(card){card.querySelector(options.detailsSelector).open=false});
render();
});
}
cards.forEach(function(card){
var details=card.querySelector(options.detailsSelector),summary=details.querySelector('summary');
details.addEventListener('toggle',function(){
summary.textContent=details.open?options.closeText:'Read more';
if(details.open&&card.id&&window.history&&window.history.replaceState){
window.history.replaceState(null,'','#'+card.id);
}else if(!details.open&&window.location.hash==='#'+card.id&&window.history&&window.history.replaceState){
window.history.replaceState(null,'',window.location.pathname+window.location.search);
}
render(details.open?card:grid);
});
var closeBtn=card.querySelector('.reader-close-btn');
if(closeBtn){
closeBtn.addEventListener('click',function(){
details.open=false;
});
}
});
setupShareControls(cards,options.cardSelector,options.itemLabel);
var hashId=window.location.hash?window.location.hash.slice(1):'';
if(hashId){
var targetCard=cards.find(function(card){return card.id===hashId});
if(targetCard){
if(filter&&targetCard.dataset.category&&filter.value!=='all'){filter.value='all'}
targetCard.querySelector(options.detailsSelector).open=true;
render(targetCard);
}
}
}
setupReaderCollection({
gridSelector:'.insight-grid',
cardSelector:'.insight-card',
detailsSelector:'.article-details',
filterSelector:'#insight-category',
countSelector:'#insight-count',
itemLabel:'article',
closeText:'Back to all articles'
});
setupReaderCollection({
gridSelector:'.project-grid',
cardSelector:'.project-card',
detailsSelector:'.project-details',
itemLabel:'project',
closeText:'Back to all projects'
});
setupReaderCollection({
gridSelector:'.leadership-grid',
cardSelector:'.leader-card',
detailsSelector:'.leader-details',
itemLabel:'leader',
closeText:'Back to all Profiles'
});
})();
