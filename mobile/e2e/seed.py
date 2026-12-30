"""Demo Physics data for the app tests. Run after `manage.py seed_pilot`, only on a throwaway database:
it replaces the Greenfield High demo content."""
from datetime import timedelta
from django.utils import timezone
from ingestion.models import *
from courses.models import *
from mock_tests.models import *
from homework.models import *
from lectures.models import *
from learning.models import *
from engagement.models import *
from question_bank.models import Topic
from engagement.services.notifications import create_notification
S=School.objects.get(name="Greenfield High")
st=SchoolMembership.objects.get(user__username="greenfield_student"); st.user.first_name="Asha Rao"; st.user.save()
te=SchoolMembership.objects.get(user__username="greenfield_teacher"); te.user.first_name="Mr. Iyer"; te.user.save()
ph=SubjectBucket.objects.get(school=S,name="Physics"); now=timezone.now()
for M in (Course,MockTest,Assignment,Lecture,FlashcardDeck,Doubt,MicroQuiz): M.objects.filter(school=S).delete()
c=Course.objects.create(school=S,bucket=ph,created_by=te,title="Laws of Motion",description="Why things move, stop and push back.",status="published",published_at=now,lesson_count=3,show_leaderboard=True)
for i,t in enumerate(["Inertia and Newton's first law","Force and acceleration","Action and reaction"]):
    l=Lesson.objects.create(course=c,order=i,title=t,xp=10,explanation="## The big idea\nA body stays at **rest** or in uniform motion unless a net force acts on it.\n\nNet force is $F = ma$, so with $m = 2\\,kg$ and $a = 3\\,m/s^2$:\n\n$$F = 2 \\times 3 = 6\\,N$$\n\n- More mass, more inertia\n- No net force, no acceleration" if i==1 else "A body stays at **rest** or in uniform motion unless a net force acts on it.\n\n- A bus stops suddenly\n- You keep moving forward",key_points=["Mass measures inertia","Net force changes motion"],sources=[{"document_id":1,"filename":"motion.pdf","page_start":4,"page_end":5}])
    for j in range(2): LessonQuestion.objects.create(lesson=l,order=j,prompt=["Which quantity measures inertia?","What is $F$ if $m=2\\,kg$ and $a=3\\,m/s^2$?"][j],options=[["Mass","Speed","Time","Volume"],["$5\\,N$","$6\\,N$","$\\frac{2}{3}\\,N$","$9\\,N$"]][j],correct_index=[0,1][j],explanation="Heavier bodies resist changes in motion more." if j==0 else "$F = ma = 6\\,N$")
    LessonCard.objects.create(lesson=l,order=0,front="State Newton's second law",back="$F = ma$")
def test(title,mode,**k):
    t=MockTest.objects.create(school=S,bucket=ph,created_by=te,title=title,topic_prompt="motion",status="published",published_at=now,question_count=3,duration_minutes=k.get("d",30),count_mcq=1,count_multi=1,count_brief=k.get("brief",1),results_mode=mode)
    MockQuestion.objects.create(test=t,order=1,qtype="mcq",prompt="The slope of a $v$–$t$ graph gives:",options=["Acceleration","Displacement","Speed","Force"],correct_indices=[0],marks=1)
    MockQuestion.objects.create(test=t,order=2,qtype="multi",prompt="Which of these are vectors?",options=["Velocity","Mass","Force","Time"],correct_indices=[0,2],marks=2)
    if k.get("brief",1): MockQuestion.objects.create(test=t,order=3,qtype="brief",prompt="Explain why a passenger falls forward when a bus stops.",model_answer="Inertia of motion.",marks=5)
    MockAssignment.objects.create(test=t,student=st,assigned_by=te); return t
t1=test("Kinematics unit test","after_review"); t2=test("Vectors quick test","immediate",brief=0); t3=test("One minute drill","immediate",brief=0,d=30)
LeaderboardSetting.objects.create(mock_test=t2,enabled=True)
create_notification(recipient=st,kind="test_assigned",title="New test: Kinematics unit test",body="30 minutes",link_path=f"/app/mock-tests/{t1.id}")
for ti,d,late in (("Free-body diagrams",2,True),("Numericals on friction",-1,False)):
    a=Assignment.objects.create(school=S,bucket=ph,created_by=te,title=ti,instructions="Solve Q1 to Q5 from the worksheet.\nUse $g = 10\\,m/s^2$.",due_at=now+timedelta(days=d),max_marks=10,allow_late=late,ai_grading=False,status="published",published_at=now)
    AssignmentTarget.objects.create(assignment=a,student=st)
Lecture.objects.create(school=S,bucket=ph,created_by=te,title="Friction, live class",description="Bring your worksheet.",status="live",starts_at=now-timedelta(minutes=2),ends_at=now+timedelta(minutes=40),teams_join_url="https://teams.microsoft.com/l/meetup-join/demo")
Lecture.objects.create(school=S,bucket=ph,created_by=te,title="Work and energy",status="scheduled",starts_at=now+timedelta(days=1),ends_at=now+timedelta(days=1,hours=1))
d=FlashcardDeck.objects.create(school=S,bucket=ph,owner=te,title="Motion formulas",visibility="bucket")
for i,(f,b) in enumerate((("First equation of motion","$v = u + at$"),("Unit of force","Newton (N)"))): Flashcard.objects.create(deck=d,order=i,front=f,back=b)
Doubt.objects.create(school=S,bucket=ph,student=st,question="Why is friction independent of area?",status="answered",answer="Because $f = \\mu N$ depends only on the normal force.",answered_by=te,answered_at=now)
q=MicroQuiz.objects.create(school=S,bucket=ph,source_type="document",source_id=1,title="Quick check: motion.pdf",status="ready")
for i in range(3): MicroQuestion.objects.create(quiz=q,order=i,prompt=f"Quick question {i+1}: SI unit of acceleration?",options=["m/s","m/s²","N","kg"],correct_index=1)
SubjectMastery.objects.filter(member=st).delete()
cs=ChatSession.objects.create(bucket=ph,member=st,title="Second law doubt")
ChatMessage.objects.create(session=cs,role="user",content="Explain F = ma")
ChatMessage.objects.create(session=cs,role="assistant",content="Force equals **mass times acceleration**: $$F = ma$$\n- Double the mass, double the force [1]",sources=[{"index":1,"document_id":1,"document_filename":"motion.pdf","page_ref":"p. 4"}])
print("seeded")
