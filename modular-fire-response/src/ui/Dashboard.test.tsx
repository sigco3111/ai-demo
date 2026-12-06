import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Dashboard } from './Dashboard';
import type { SimulationState } from '../types';
import type { DashboardProps } from './types';
afterEach(cleanup);
function props(): DashboardProps {
 const state: SimulationState = {time:24,playing:true,speed:1,mode:'guided',phase:1,complete:false,
 units:[{id:'water-01',name:'급수 수송차 01',kind:'water',station:'NORTH',position:[0,0,0],home:[0,0,0],destination:[0,0,0],battery:90,water:800,capacity:800,status:'enroute',task:'前往集结区',route:[],travel:0,deployment:0}],
 water:{buffer:1400,capacity:1800,inflow:0,outflow:0,totalUsed:0,interruptedFor:0,connected:false,sourceAvailable:true,refillCycles:0},
 flags:{blockedRoad:false,lowWater:false,droneFault:false,powerFault:false,airConcept:true,liftConcept:false},
 approvals:{dispatch:true,connection:false,rescue:false,lift:false},life:{detected:true,confirmed:false,rescued:0,source:'가시광과 열화상'},events:[],metrics:{firstRecon:12,firstArrival:null,delivered:0,energySwaps:0}};
 return {state,command:vi.fn(),selectedId:'incident',select:vi.fn(),view:'overview',setView:vi.fn(),camera:vi.fn(),touring:false,setTouring:vi.fn(),contextLost:false};
}
describe('dashboard controls',()=>{
 it('pauses the shared simulation',()=>{const p=props();render(<Dashboard {...p}/>);fireEvent.click(screen.getByRole('button',{name:'시연 일시 정지'}));expect(p.command).toHaveBeenCalledWith({type:'toggle-play'});});
 it('selects a searched vehicle',()=>{const p=props();render(<Dashboard {...p}/>);fireEvent.change(screen.getByRole('searchbox'),{target:{value:'급수'}});fireEvent.click(screen.getByRole('option',{name:/급수 수송차 01/}));expect(p.select).toHaveBeenCalledWith('water-01');});
 it('switches view without restarting the task',()=>{const p=props();render(<Dashboard {...p}/>);fireEvent.click(screen.getByRole('tab',{name:'현장 따라가기'}));expect(p.setView).toHaveBeenCalledWith('follow');expect(p.command).not.toHaveBeenCalled();});
 it('exposes manual connection authorization',()=>{const p=props();p.state.mode='command';render(<Dashboard {...p}/>);fireEvent.click(screen.getByRole('button',{name:'급수 연결 확인'}));expect(p.command).toHaveBeenCalledWith({type:'approve',key:'connection'});});
 it('resets the task explicitly',()=>{const p=props();render(<Dashboard {...p}/>);fireEvent.click(screen.getByRole('button',{name:'시연 다시 시작'}));expect(p.command).toHaveBeenCalledWith({type:'reset'});});
 it('shows a context loss status while retaining commands',()=>{const p=props();p.contextLost=true;render(<Dashboard {...p}/>);expect(screen.getByRole('alert').textContent).toContain('그래픽');expect(screen.getByRole('button',{name:'시연 일시 정지'})).toBeTruthy();});
 it('identifies night response and derives equipment classes from the fleet',()=>{const p=props();render(<Dashboard {...p}/>);expect(screen.getByText(/야간 작전/)).toBeTruthy();expect(screen.getByText(/1종 장비/)).toBeTruthy();});
 it('describes the mobile supply hub instead of a fixed pump',()=>{const p=props();p.selectedId='water-node';render(<Dashboard {...p}/>);expect(screen.getByRole('heading',{name:'이동 급수 허브'})).toBeTruthy();expect(screen.queryByText(/고정 펌프조/)).toBeNull();});
});
