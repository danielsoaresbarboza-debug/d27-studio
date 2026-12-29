import cv2,numpy as np,glob,os,sys
D=sys.argv[1]
for f in sorted(glob.glob(D+'/p[0-9][0-9].webp')):
    i=cv2.resize(cv2.imread(f),(360,360),interpolation=cv2.INTER_AREA).astype(np.float32)/255;m=i.max(2)
    b=(cv2.GaussianBlur(m,(0,0),2)>.17).astype(np.uint8);b=cv2.morphologyEx(b,cv2.MORPH_CLOSE,cv2.getStructuringElement(2,(35,35)));cs,_=cv2.findContours(b,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);s=np.zeros_like(b)
    if cs:cv2.drawContours(s,[max(cs,key=cv2.contourArea)],-1,1,-1)
    s=cv2.GaussianBlur(cv2.erode(s,np.ones((3,3))).astype(np.float32),(0,0),1.6);a=np.clip(np.maximum(np.clip(m*1.5-.05,0,1)*np.clip(s*1.0+.25,0,1),s*.62),0,1)
    y,x=np.mgrid[0:360,0:360]/360.;a*=np.clip((1-np.abs(x-.5)*2)*9,0,1)*np.clip(y*14,0,1)
    c=np.clip(i/np.maximum(a,.35)[...,None],0,1);cv2.imwrite(f.replace('/p','/h'),(np.dstack([c,a])*255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,84])
