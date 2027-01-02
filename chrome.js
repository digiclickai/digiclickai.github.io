(function(){var L=[["/work/","Work"],["/bots/","Bots","hot"],["/#pricing","Prices"],["/services/","Services"],["/templates/","Free templates"],["/guides/","Guides"],["/#process","How it works"],["/#faq","FAQ"],["/cities/","3D cities"]];
var h=document.querySelector("header");if(!h||document.querySelector(".mnav"))return;var p=location.pathname.replace(/index\.html$/,"");
var n=document.createElement("nav");n.className="mnav";n.setAttribute("aria-label","Site");
n.innerHTML=L.map(function(x){var cur=x[0].indexOf("#")<0&&p.indexOf(x[0])===0;return '<a href="'+x[0]+'"'+(cur?' aria-current="page"':"")+(x[2]&&!cur?' class="'+x[2]+'"':"")+'>'+x[1]+'</a>'}).join("");
h.parentNode.insertBefore(n,h.nextSibling);})();
