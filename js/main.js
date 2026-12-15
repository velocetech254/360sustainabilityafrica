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
document.querySelectorAll('.bg').forEach(function(bg){var s=bg.querySelectorAll('.slide'),i=0;
setInterval(function(){s[i].classList.remove('on');i=(i+1)%s.length;s[i].classList.add('on')},6000)});
var whyBackground=document.querySelector('.why-background');
if(whyBackground&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
var whySlides=whyBackground.querySelectorAll('.why-slide'),whyIndex=0;
setInterval(function(){whySlides[whyIndex].classList.remove('on');whyIndex=(whyIndex+1)%whySlides.length;whySlides[whyIndex].classList.add('on')},3000);
}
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
})();
